// Binary search tree (BST): each node has at most two children, and
// everything in its left subtree is smaller than it and everything in
// the right one, larger. It's the idea behind std::set and std::map (which
// also keep themselves balanced: they're red-black trees).
//
// Compile and run:
//   g++ -std=c++17 -Wall -Wextra binary_search_tree.cpp -o binary_search_tree
//   ./binary_search_tree

#include <algorithm>
#include <iostream>
#include <vector>

struct Node {
    int value;
    Node* left;
    Node* right;

    explicit Node(int v) : value(v), left(nullptr), right(nullptr) {}
};

class BinarySearchTree {
public:
    BinarySearchTree() = default;

    ~BinarySearchTree() {
        destroy(root);
    }

    // We forbid copies to keep the example simple.
    BinarySearchTree(const BinarySearchTree&) = delete;
    BinarySearchTree& operator=(const BinarySearchTree&) = delete;

    // O(h): at each node a whole subtree is discarded (h = height of the tree).
    bool find(int value) const {
        Node* current = root;
        while (current != nullptr) {
            if (value == current->value) {
                return true;
            }
            if (value < current->value) {
                current = current->left;
            } else {
                current = current->right;
            }
        }
        return false;
    }

    // O(h): goes down like find to a nullptr pointer and hangs the new node there.
    bool insert(int value) {
        Node* parent = nullptr;
        Node* current = root;
        while (current != nullptr) {
            if (value == current->value) {
                return false;  // no duplicates, like std::set
            }
            parent = current;
            if (value < current->value) {
                current = current->left;
            } else {
                current = current->right;
            }
        }
        Node* newNode = new Node(value);
        if (parent == nullptr) {
            root = newNode;
        } else if (value < parent->value) {
            parent->left = newNode;
        } else {
            parent->right = newNode;
        }
        count++;
        return true;
    }

    // O(h): finds the node (and its parent) and handles one of three cases.
    bool remove(int value) {
        Node* parent = nullptr;
        Node* current = root;
        while (current != nullptr && current->value != value) {
            parent = current;
            current = (value < current->value) ? current->left : current->right;
        }
        if (current == nullptr) {
            return false;  // it isn't there
        }
        // Case 3, two children: we copy the successor (the smallest in the right
        // subtree) and move on to delete the successor, which has no left child.
        if (current->left != nullptr && current->right != nullptr) {
            Node* successorParent = current;
            Node* successor = current->right;
            while (successor->left != nullptr) {
                successorParent = successor;
                successor = successor->left;
            }
            current->value = successor->value;
            parent = successorParent;
            current = successor;
        }
        // Cases 1 and 2, leaf or a single child: the child (or nullptr) takes its place.
        Node* child = (current->left != nullptr) ? current->left : current->right;
        if (parent == nullptr) {
            root = child;
        } else if (parent->left == current) {
            parent->left = child;
        } else {
            parent->right = child;
        }
        delete current;
        count--;
        return true;
    }

    // The traversals visit each node once: O(n).
    std::vector<int> inorderTraversal() const {
        std::vector<int> output;
        inorder(root, output);
        return output;
    }

    std::vector<int> preorderTraversal() const {
        std::vector<int> output;
        preorder(root, output);
        return output;
    }

    std::vector<int> postorderTraversal() const {
        std::vector<int> output;
        postorder(root, output);
        return output;
    }

    // How many levels it has (0 if it's empty).
    int height() const {
        return height(root);
    }

    int size() const {
        return count;
    }

private:
    Node* root = nullptr;
    int count = 0;

    // O(n): left, node, right. In a BST, it comes out from smallest to largest.
    void inorder(Node* node, std::vector<int>& output) const {
        if (node == nullptr) {
            return;
        }
        inorder(node->left, output);
        output.push_back(node->value);
        inorder(node->right, output);
    }

    // O(n): node, left, right. It's useful to copy the tree as it is.
    void preorder(Node* node, std::vector<int>& output) const {
        if (node == nullptr) {
            return;
        }
        output.push_back(node->value);
        preorder(node->left, output);
        preorder(node->right, output);
    }

    // O(n): left, right, node. The children before the parent.
    void postorder(Node* node, std::vector<int>& output) const {
        if (node == nullptr) {
            return;
        }
        postorder(node->left, output);
        postorder(node->right, output);
        output.push_back(node->value);
    }

    // O(n): visits each node once.
    int height(Node* node) const {
        if (node == nullptr) {
            return 0;
        }
        return 1 + std::max(height(node->left), height(node->right));
    }

    // In postorder: a node is freed after its two children.
    void destroy(Node* node) {
        if (node == nullptr) {
            return;
        }
        destroy(node->left);
        destroy(node->right);
        delete node;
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
    BinarySearchTree tree;
    for (int v : {50, 30, 70, 20, 40, 60, 80}) {
        tree.insert(v);
    }
    std::cout << std::boolalpha;
    std::cout << "insert(40) again = " << tree.insert(40) << " (it was already there)\n";
    std::cout << "size = " << tree.size() << ", height = " << tree.height() << "\n";

    std::cout << "find(60) = " << tree.find(60) << "\n";
    std::cout << "find(65) = " << tree.find(65) << "\n";

    print("inorder   ", tree.inorderTraversal());
    print("preorder  ", tree.preorderTraversal());
    print("postorder ", tree.postorderTraversal());

    tree.remove(20);  // case 1: a leaf
    print("remove(20), a leaf           ", tree.inorderTraversal());
    tree.remove(30);  // case 2: a single child (40)
    print("remove(30), one child        ", tree.inorderTraversal());
    tree.remove(50);  // case 3: two children (the root; its successor, 60, replaces it)
    print("remove(50), two children     ", tree.inorderTraversal());
    print("preorder afterwards          ", tree.preorderTraversal());
    std::cout << "remove(99) = " << tree.remove(99) << " (it isn't there)\n";

    // Inserting in order builds a "list": the height grows with each value.
    BinarySearchTree degenerate;
    for (int v = 1; v <= 7; v++) {
        degenerate.insert(v);
    }
    std::cout << "1..7 in order: height = " << degenerate.height() << "\n";

    BinarySearchTree balanced;
    for (int v : {4, 2, 6, 1, 3, 5, 7}) {
        balanced.insert(v);
    }
    std::cout << "4, 2, 6, 1, 3, 5, 7: height = " << balanced.height() << "\n";

    return 0;
}
