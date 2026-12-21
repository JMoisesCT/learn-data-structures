// Two ways to store the same graph in memory:
//
// - Adjacency matrix: a V × V table. matrix[u][v] is 1 if there is an
//   edge from u to v and 0 if not. It answers "is there an edge?" in O(1), but
//   it takes O(V²) even if the graph has few edges, and to know the neighbors
//   of a vertex you have to look at its whole row.
// - Adjacency list: for each vertex, a vector with its neighbors.
//   It takes O(V + E) and has the neighbors at hand, but "is there an edge?"
//   has to search the list: O(degree).
//
// Both classes have the same operations and accept undirected graphs
// (each edge is written in both directions) and directed ones (only from u to v).
// The standard library has no "graph" type: it's built with std::vector.
//
// Compile and run:
//   g++ -std=c++17 -Wall -Wextra graph_representation.cpp -o graph_representation
//   ./graph_representation

#include <algorithm>
#include <iostream>
#include <stdexcept>
#include <vector>

class MatrixGraph {
public:
    // V × V zeros: it takes O(V²) from the start, even with no edges.
    MatrixGraph(int n, bool directed) : matrix(n, std::vector<int>(n, 0)), directed(directed) {}

    int vertexCount() const {
        return static_cast<int>(matrix.size());
    }

    // O(1): hasEdge looks at a single cell (no repeated edges or self-loops).
    bool addEdge(int u, int v) {
        if (hasEdge(u, v) || u == v) {  // hasEdge validates u and v
            return false;
        }
        matrix[u][v] = 1;
        if (!directed) {
            matrix[v][u] = 1;
        }
        return true;
    }

    // O(1): the cell is switched off (and its mirror, if undirected).
    bool removeEdge(int u, int v) {
        if (!hasEdge(u, v)) {  // hasEdge validates u and v
            return false;
        }
        matrix[u][v] = 0;
        if (!directed) {
            matrix[v][u] = 0;
        }
        return true;
    }

    // O(1): the cell in row u, column v is read directly.
    bool hasEdge(int u, int v) const {
        validate(u);
        validate(v);
        return matrix[u][v] == 1;
    }

    // O(V): you have to look at the whole row, zeros included.
    std::vector<int> neighbors(int u) const {
        validate(u);
        std::vector<int> result;
        for (int v = 0; v < vertexCount(); v++) {
            if (matrix[u][v] == 1) {
                result.push_back(v);
            }
        }
        return result;
    }

    void show() const {
        for (const auto& row : matrix) {
            std::cout << " ";
            for (int x : row) {
                std::cout << " " << x;
            }
            std::cout << "\n";
        }
    }

private:
    std::vector<std::vector<int>> matrix;
    bool directed;

    void validate(int u) const {
        if (u < 0 || u >= vertexCount()) {
            throw std::out_of_range("invalid vertex");
        }
    }
};

class ListGraph {
public:
    // V empty lists: it takes O(V) and grows with each edge, O(V + E) in total.
    ListGraph(int n, bool directed) : adjacent(n), directed(directed) {}

    int vertexCount() const {
        return static_cast<int>(adjacent.size());
    }

    // O(degree(u)): hasEdge walks u's list (no repeated edges or self-loops).
    bool addEdge(int u, int v) {
        if (hasEdge(u, v) || u == v) {  // hasEdge validates u and v
            return false;
        }
        adjacent[u].push_back(v);
        if (!directed) {
            adjacent[v].push_back(u);
        }
        return true;
    }

    // O(degree(u) + degree(v)): each number has to be found to erase it.
    bool removeEdge(int u, int v) {
        if (!hasEdge(u, v)) {  // hasEdge validates u and v
            return false;
        }
        eraseValue(adjacent[u], v);
        if (!directed) {
            eraseValue(adjacent[v], u);
        }
        return true;
    }

    // O(degree(u)): std::find walks u's list until it finds v.
    bool hasEdge(int u, int v) const {
        validate(u);
        validate(v);
        return std::find(adjacent[u].begin(), adjacent[u].end(), v) != adjacent[u].end();
    }

    // O(1): the list already has only the neighbors; it's returned without copying it.
    const std::vector<int>& neighbors(int u) const {
        validate(u);
        return adjacent[u];
    }

    void show() const {
        for (int u = 0; u < vertexCount(); u++) {
            std::cout << "  " << u << " ->";
            for (int v : adjacent[u]) {
                std::cout << " " << v;
            }
            std::cout << "\n";
        }
    }

private:
    std::vector<std::vector<int>> adjacent;
    bool directed;

    void validate(int u) const {
        if (u < 0 || u >= vertexCount()) {
            throw std::out_of_range("invalid vertex");
        }
    }

    // O(length of the list): finds x and erases it; the ones behind move up one place.
    static void eraseValue(std::vector<int>& list, int x) {
        list.erase(std::find(list.begin(), list.end(), x));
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
    // The graph from the animation: 6 vertices and 7 edges, stored both ways.
    const int edges[][2] = {{0, 1}, {0, 2}, {1, 2}, {1, 3}, {2, 4}, {3, 5}, {4, 5}};
    MatrixGraph matrix(6, false);
    ListGraph list(6, false);
    for (const auto& e : edges) {
        matrix.addEdge(e[0], e[1]);
        list.addEdge(e[0], e[1]);
    }
    std::cout << "Adjacency matrix (36 cells, 14 ones):\n";
    matrix.show();
    std::cout << "Adjacency list (14 numbers):\n";
    list.show();

    std::cout << std::boolalpha;
    std::cout << "hasEdge(1, 3): matrix " << matrix.hasEdge(1, 3) << ", list " << list.hasEdge(1, 3) << "\n";
    std::cout << "hasEdge(0, 5): matrix " << matrix.hasEdge(0, 5) << ", list " << list.hasEdge(0, 5) << "\n";
    print("neighbors(2) in the matrix", matrix.neighbors(2));
    print("neighbors(2) in the list  ", list.neighbors(2));
    std::cout << "addEdge(1, 0) = " << list.addEdge(1, 0) << " (already there)\n";
    std::cout << "addEdge(3, 3) = " << matrix.addEdge(3, 3) << " (self-loop)\n";

    matrix.removeEdge(1, 2);
    list.removeEdge(1, 2);
    print("without 1-2, neighbors(1) in the matrix", matrix.neighbors(1));
    print("without 1-2, neighbors(1) in the list  ", list.neighbors(1));

    // Directed: each arc goes one way only and the matrix is no longer symmetric.
    const int arcs[][2] = {{0, 1}, {0, 2}, {1, 3}, {2, 1}, {3, 5}, {4, 2}, {5, 4}};
    MatrixGraph directedMatrix(6, true);
    ListGraph directedList(6, true);
    for (const auto& a : arcs) {
        directedMatrix.addEdge(a[0], a[1]);
        directedList.addEdge(a[0], a[1]);
    }
    std::cout << "Directed, matrix:\n";
    directedMatrix.show();
    std::cout << "Directed, list:\n";
    directedList.show();
    std::cout << "hasEdge(2, 1) = " << directedMatrix.hasEdge(2, 1) << ", hasEdge(1, 2) = " << directedMatrix.hasEdge(1, 2) << "\n";

    try {
        matrix.hasEdge(0, 9);
    } catch (const std::out_of_range& e) {
        std::cout << "hasEdge(0, 9) throws out_of_range: " << e.what() << "\n";
    }
    return 0;
}
