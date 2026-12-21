// Undirected graph stored as an adjacency list: for each vertex,
// a vector with its neighbors. BFS traversals (by layers, with a queue) and DFS
// (as deep as possible, with a stack or with recursion), distances in
// edges and connected components.
//
// The standard library has no "graph" type: it's built with
// std::vector<std::vector<int>>, std::queue and std::stack.
//
// Compile and run:
//   g++ -std=c++17 -Wall -Wextra graph.cpp -o graph
//   ./graph

#include <algorithm>
#include <iostream>
#include <queue>
#include <stack>
#include <stdexcept>
#include <vector>

class Graph {
public:
    // The vertices are 0, 1, ..., n - 1, with no edges yet.
    explicit Graph(int n) : adjacent(n) {}

    int vertexCount() const {
        return static_cast<int>(adjacent.size());
    }

    // O(degree(u)): checks that it isn't there already (no repeated edges or self-loops).
    // It's undirected: v goes into u's list and u into v's.
    bool addEdge(int u, int v) {
        validate(u);
        validate(v);
        if (u == v || std::find(adjacent[u].begin(), adjacent[u].end(), v) != adjacent[u].end()) {
            return false;
        }
        adjacent[u].push_back(v);
        adjacent[v].push_back(u);
        return true;
    }

    // O(V + E): traverses by layers. Each vertex enters the queue only once
    // (it's marked when it enters) and each adjacency list is looked at once.
    std::vector<int> bfs(int source) const {
        validate(source);
        std::vector<bool> visited(adjacent.size(), false);
        std::vector<int> order;
        std::queue<int> queue;
        visited[source] = true;
        queue.push(source);
        while (!queue.empty()) {
            int u = queue.front();
            queue.pop();
            order.push_back(u);
            for (int v : adjacent[u]) {
                if (!visited[v]) {
                    visited[v] = true;
                    queue.push(v);
                }
            }
        }
        return order;
    }

    // O(V + E): a BFS that writes down how many edges away from the source each
    // vertex is (-1 if it can't be reached). It's the shortest path in edges.
    std::vector<int> distances(int source) const {
        validate(source);
        std::vector<int> dist(adjacent.size(), -1);
        std::queue<int> queue;
        dist[source] = 0;
        queue.push(source);
        while (!queue.empty()) {
            int u = queue.front();
            queue.pop();
            for (int v : adjacent[u]) {
                if (dist[v] == -1) {
                    dist[v] = dist[u] + 1;
                    queue.push(v);
                }
            }
        }
        return dist;
    }

    // O(V + E): goes as deep as possible before backtracking. A vertex
    // can enter the stack several times; it's only marked when it leaves.
    std::vector<int> dfs(int source) const {
        validate(source);
        std::vector<bool> visited(adjacent.size(), false);
        std::vector<int> order;
        std::stack<int> stack;
        stack.push(source);
        while (!stack.empty()) {
            int u = stack.top();
            stack.pop();
            if (visited[u]) {
                continue;  // already visited through another path
            }
            visited[u] = true;
            order.push_back(u);
            // In reverse, so the first neighbor ends up on top and leaves first.
            for (auto it = adjacent[u].rbegin(); it != adjacent[u].rend(); ++it) {
                if (!visited[*it]) {
                    stack.push(*it);
                }
            }
        }
        return order;
    }

    // O(V + E): the same DFS, but the stack is the call stack.
    std::vector<int> recursiveDfs(int source) const {
        validate(source);
        std::vector<bool> visited(adjacent.size(), false);
        std::vector<int> order;
        visit(source, visited, order);
        return order;
    }

    // O(V + E): each traversal that starts at an unvisited vertex
    // discovers a new component (an "island" of the graph).
    int countComponents() const {
        std::vector<bool> visited(adjacent.size(), false);
        std::vector<int> order;
        int components = 0;
        for (int u = 0; u < vertexCount(); u++) {
            if (!visited[u]) {
                visit(u, visited, order);
                components++;
            }
        }
        return components;
    }

private:
    std::vector<std::vector<int>> adjacent;

    void validate(int u) const {
        if (u < 0 || u >= vertexCount()) {
            throw std::out_of_range("invalid vertex");
        }
    }

    void visit(int u, std::vector<bool>& visited, std::vector<int>& order) const {
        visited[u] = true;
        order.push_back(u);
        for (int v : adjacent[u]) {
            if (!visited[v]) {
                visit(v, visited, order);
            }
        }
    }
};

void print(const char* name, const std::vector<int>& values) {
    std::cout << name << ":";
    for (int v : values) {
        std::cout << " " << v;
    }
    std::cout << "\n";
}

int main() {
    // The graph from the animation: 8 vertices and 10 edges.
    Graph g(8);
    const int edges[][2] = {{0, 1}, {0, 2}, {1, 3}, {1, 4}, {2, 4}, {2, 5}, {3, 6}, {4, 6}, {5, 7}, {6, 7}};
    for (const auto& e : edges) {
        g.addEdge(e[0], e[1]);
    }
    std::cout << std::boolalpha;
    std::cout << "addEdge(4, 1) = " << g.addEdge(4, 1) << " (already there)\n";
    std::cout << "addEdge(3, 3) = " << g.addEdge(3, 3) << " (self-loop)\n";

    print("bfs(0)          ", g.bfs(0));
    print("distances(0)    ", g.distances(0));
    print("dfs(0)          ", g.dfs(0));
    print("recursiveDfs(0) ", g.recursiveDfs(0));
    std::cout << "components = " << g.countComponents() << "\n";

    // Three islands: a triangle, a loose edge and a path.
    Graph islands(8);
    for (const auto& e : std::vector<std::vector<int>>{{0, 1}, {1, 2}, {0, 2}, {3, 4}, {5, 6}, {6, 7}}) {
        islands.addEdge(e[0], e[1]);
    }
    std::cout << "islands: components = " << islands.countComponents() << "\n";
    print("islands: distances(0)", islands.distances(0));

    try {
        g.bfs(9);
    } catch (const std::out_of_range& e) {
        std::cout << "bfs(9) throws out_of_range: " << e.what() << "\n";
    }
    return 0;
}
