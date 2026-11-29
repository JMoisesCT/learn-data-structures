// AVL tree: a binary search tree that rebalances itself. Each node
// stores its height, and at every node the heights of the two subtrees
// differ by 1 at most (the balance factor is -1, 0 or +1). When an
// insertion or a removal breaks it, one or two rotations fix it in O(1).
// That way the height stays O(log n) even if the values arrive sorted.
//
// Here the balance factor is height(right) - height(left): positive if there's
// extra height on the right. Many books use the opposite, left - right; that
// version is in avl_tree_left_minus_right.cpp (only balanceFactor and the
// signs in rebalance change).
//
// std::set and std::map are also balanced trees, but red-black: a
// less strict rule that rotates less when inserting and removing.
//
// Compile and run:
//   g++ -std=c++17 -Wall -Wextra avl_tree.cpp -o avl_tree
//   ./avl_tree

#include <algorithm>
#include <iostream>
#include <vector>

struct Node {
    int value;
    int height;  // levels of its subtree: a leaf has height 1
    Node* left;
    Node* right;

    explicit Node(int v) : value(v), height(1), left(nullptr), right(nullptr) {}
};

class AVLTree {
public:
    AVLTree() = default;

    ~AVLTree() {
        destroy(root);
    }

    // We forbid copies to keep the example simple.
    AVLTree(const AVLTree&) = delete;
    AVLTree& operator=(const AVLTree&) = delete;

    // O(log n): same as in a BST, but the height is always O(log n).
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

    // O(log n): returns false if the value was already there (no duplicates, like std::set).
    bool insert(int value) {
        int before = count;
        root = insertInto(root, value);
        return count > before;
    }

    // O(log n): returns false if the value wasn't there.
    bool remove(int value) {
        int before = count;
        root = removeFrom(root, value);
        return count < before;
    }

    std::vector<int> inorderTraversal() const {
        std::vector<int> output;
        inorder(root, output);
        return output;
    }

    // How many levels it has (0 if it's empty). O(1): the root has it stored.
    int treeHeight() const {
        return height(root);
    }

    int size() const {
        return count;
    }

private:
    Node* root = nullptr;
    int count = 0;

    // O(1): the height is stored in the node; nullptr's is 0.
    static int height(Node* node) {
        return node == nullptr ? 0 : node->height;
    }

    // O(1): height of the right one minus that of the left one. In an AVL it's -1, 0 or +1.
    static int balanceFactor(Node* node) {
        return height(node->right) - height(node->left);
    }

    // O(1): it's recomputed from the (already correct) heights of its two children.
    static void updateHeight(Node* node) {
        node->height = 1 + std::max(height(node->left), height(node->right));
    }

    // O(1): the left child x goes up and y goes down to its right. The middle
    // subtree (t2, larger than x and smaller than y) changes parent. Returns the new root.
    static Node* rotateRight(Node* y) {
        Node* x = y->left;
        Node* t2 = x->right;
        x->right = y;
        y->left = t2;
        updateHeight(y);
        updateHeight(x);
        return x;
    }

    // O(1): the mirror of rotateRight. The right child y goes up and x goes down to its left.
    static Node* rotateLeft(Node* x) {
        Node* y = x->right;
        Node* t2 = y->left;
        y->left = x;
        x->right = t2;
        updateHeight(x);
        updateHeight(y);
        return y;
    }

    // O(1): if the node ended up with factor +2 or -2, it fixes it with one or two
    // rotations. Returns the (maybe new) root of that subtree.
    static Node* rebalance(Node* node) {
        updateHeight(node);
        int balance = balanceFactor(node);
        if (balance < -1) {  // heavy on the left
            if (balanceFactor(node->left) > 0) {
                node->left = rotateLeft(node->left);  // left-right case
            }
            return rotateRight(node);  // left-left case
        }
        if (balance > 1) {  // heavy on the right
            if (balanceFactor(node->right) < 0) {
                node->right = rotateRight(node->right);  // right-left case
            }
            return rotateLeft(node);  // right-right case
        }
        return node;  // it was already balanced
    }

    // O(log n): goes down as in a BST and, on the way back from the recursion, each node
    // on the path is rebalanced. Returns the (maybe new) root of the subtree.
    Node* insertInto(Node* node, int value) {
        if (node == nullptr) {
            count++;
            return new Node(value);
        }
        if (value < node->value) {
            node->left = insertInto(node->left, value);
        } else if (value > node->value) {
            node->right = insertInto(node->right, value);
        } else {
            return node;  // it was already there: nothing changes
        }
        return rebalance(node);
    }

    // O(log n): removes as in a BST and rebalances on the way back. Unlike
    // insert, it may need to rotate at more than one level of the path.
    Node* removeFrom(Node* node, int value) {
        if (node == nullptr) {
            return nullptr;  // it isn't there
        }
        if (value < node->value) {
            node->left = removeFrom(node->left, value);
        } else if (value > node->value) {
            node->right = removeFrom(node->right, value);
        } else if (node->left == nullptr || node->right == nullptr) {
            Node* child = (node->left != nullptr) ? node->left : node->right;
            delete node;  // leaf or one child: the child (or nullptr) takes its place
            count--;
            return child;
        } else {
            Node* successor = node->right;  // two children: the smallest in the right subtree
            while (successor->left != nullptr) {
                successor = successor->left;
            }
            node->value = successor->value;
            node->right = removeFrom(node->right, successor->value);
        }
        return rebalance(node);
    }

    void inorder(Node* node, std::vector<int>& output) const {
        if (node == nullptr) {
            return;
        }
        inorder(node->left, output);
        output.push_back(node->value);
        inorder(node->right, output);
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
    std::cout << std::boolalpha;

    // The same values that left the BST as a list of height 7.
    AVLTree tree;
    for (int v = 1; v <= 7; v++) {
        tree.insert(v);
    }
    std::cout << "1..7 in order: height = " << tree.treeHeight() << " (in a BST it would be 7)\n";
    print("inorder", tree.inorderTraversal());

    // With 1000 sorted values the height stays at 10, close to log2(1000).
    AVLTree big;
    for (int v = 1; v <= 1000; v++) {
        big.insert(v);
    }
    std::cout << "1..1000 in order: height = " << big.treeHeight() << "\n";

    std::cout << "insert(4) again = " << tree.insert(4) << " (it was already there)\n";
    std::cout << "find(6) = " << tree.find(6) << ", find(9) = " << tree.find(9) << "\n";

    // Double rotation: 30, 10 and then 20 (left-right).
    AVLTree zigzag;
    for (int v : {30, 10, 20}) {
        zigzag.insert(v);
    }
    std::cout << "30, 10, 20: height = " << zigzag.treeHeight() << " (20 moves up to the root)\n";

    // Removing can also unbalance: it's rebalanced on the way back.
    for (int v : {1, 3, 2}) {
        tree.remove(v);
    }
    print("remove 1, 3 and 2", tree.inorderTraversal());
    std::cout << "height = " << tree.treeHeight() << ", size = " << tree.size() << "\n";
    std::cout << "remove(99) = " << tree.remove(99) << " (it isn't there)\n";

    return 0;
}
