# Glosario para la versión en inglés

Nombres en inglés de los identificadores de los ejemplos (`ejemplos/cpp/en/`), para que el mismo concepto se llame igual en todos los temas. Al traducir un tema, usa estos nombres y agrega los nuevos.

## Generales

| Español | Inglés |
| --- | --- |
| `Nodo` | `Node` |
| `valor` | `value` |
| `siguiente` | `next` |
| `anterior` | `prev` |
| `cabeza` | `head` |
| `cola` (puntero al último nodo) | `tail` |
| `cantidad` | `count` |
| `tamano()` | `size()` |
| `capacidad` | `capacity` |
| `estaVacia()` | `isEmpty()` |
| `imprimir()` | `print()` |
| `nuevo` (nodo recién creado) | `newNode` |
| `temp` | `temp` |
| `texto` | `text` |
| `resultado` | `result` |
| `izq` / `der` | `left` / `right` |
| `pasos` (contador de pasos) | `steps` |

## Por tema

| Tema | Español | Inglés |
| --- | --- | --- |
| Vector dinámico | `VectorDinamico` / `datos` / `tamano` (variable) / `capacidad` | `DynamicArray` / `data` / `size` / `capacity` |
| Vector dinámico | `size()` / `capacity()` (métodos) | `getSize()` / `getCapacity()` (así no chocan con las variables `size` y `capacity`) |
| Vector dinámico | `obtener` / `agregarAlFinal` / `insertar` / `eliminarEn` / `buscar` | `get` / `pushBack` / `insert` / `removeAt` / `find` |
| Vector dinámico | `redimensionar` / `nuevaCapacidad` / `nuevos` | `resize` / `newCapacity` / `newData` |
| Lista enlazada | `ListaEnlazada` | `LinkedList` |
| Lista enlazada | `nodoEn(i)` | `nodeAt(i)` |
| Lista enlazada | `obtener(i)` | `get(i)` |
| Lista enlazada | `insertarAlInicio` / `insertarAlFinal` / `insertarEn` | `insertAtFront` / `insertAtBack` / `insertAt` |
| Lista enlazada | `buscar` / `eliminar` / `eliminarEn` | `find` / `remove` / `removeAt` |
| Lista enlazada | `tamano` (variable) / `actual` / `anterior` (variable local) / `nodo` / `lista` | `size` / `current` / `prev` / `node` / `list` |
| Lista doblemente enlazada | `ListaDoble` | `DoublyLinkedList` |
| Lista doblemente enlazada | `anterior` / `siguiente` (campos del nodo y variables locales de `insertarEn`) | `prev` / `next` |
| Lista doblemente enlazada | `eliminarAlInicio` / `eliminarAlFinal` / `desenganchar` | `removeFront` / `removeBack` / `unlink` |
| Lista doblemente enlazada | `imprimirAlReves` | `printBackward` |
| Lista circular | `ListaCircular` / `ultimo` / `primero()` (método y variable local de `eliminarPrimero`) | `CircularList` / `last` / `first()` |
| Lista circular | `rotar` / `eliminarPrimero` / `vacia()` | `rotate` / `removeFirst` / `isEmpty()` |
| Lista circular | `unTurno` / `procesos` / `falta` / `quedan` / `tiempo` / `turno` | `takeTurn` / `processes` / `remaining` / `leftover` / `time` / `turn` |
| Lambdas | `elevarAlCuadrado` / `cuadrado` / `resultado` | `computeSquare` / `square` / `result` |
| Lambdas | `capturaPorValor` / `multiplicar` | `captureByValue` / `multiply` |
| Lambdas | `sumarConReferencia` / `numeros` / `acumular` | `sumWithReference` / `numbers` / `addToTotal` |
| Lambdas | `sumaDeCuadrados` / `sumarCuadrados` / `suma` | `sumOfSquares` / `sumSquares` / `sum` |
| Lambdas | `usarSumador` / `crearSumador` / `sumarBase` | `useAdder` / `makeAdder` / `addBase` |
| Lambdas | `contarMayores` / `limite` / `primerMultiplo` | `countGreater` / `limit` / `firstMultiple` |
| Lambdas | `ordenarDescendente` / `ordenarPorCercania` / `centro` / `ordenarParesPrimero` | `sortDescending` / `sortByCloseness` / `center` / `sortEvensFirst` |
| Lambdas | `imprimir` / `mayor` / `llamadas` / `contar` / `copiaTodo` / `refTodo` / `menorPrimero` / `cola` | `print` / `larger` / `calls` / `counter` / `copyAll` / `refAll` / `smallestFirst` / `pq` |
| Notación algorítmica | `pasos` / `datos` / `suma` | `steps` / `data` / `total` |
| Notación algorítmica | `obtener` / `sumar` / `hayRepetidos` | `get` / `sum` / `hasDuplicates` |
| Notación algorítmica | `busquedaBinaria` / `objetivo` / `medio` | `binarySearch` / `target` / `mid` |
| Notación algorítmica | `contarPresentes` / `consultas` / `encontrados` | `countPresent` / `queries` / `found` |
| Recursión | `sumaDigitos` / `imprimirDigitos` / `imprimirAlReves` | `digitSum` / `printDigits` / `printReversed` |
| Recursión | `invertir` / `acumulado` | `reverseDigits` / `accumulated` |
| Recursión | `aBase` / `DIGITOS` | `toBase` / `DIGITS` |
| Recursión | `esPalindromo` / `palabra` | `isPalindrome` / `word` |
| Recursión | `potencia` / `exponente` / `mitad` | `power` / `exponent` / `half` |
| Recursión | `fibonacci` / `fibonacciMemo` / `memo` | `fibonacci` / `fibonacciMemo` / `memo` |
| Pila | `PilaEnlazada` | `LinkedStack` |
| Pila | `apilar` / `desapilar` / `cima` | `push` / `pop` / `peek` |
| Pila | `tope` (puntero a la cima) | `top` |
| Pila | `usarStack` | `useStack` |
| Pila | `estanBalanceados` / `abiertos` / `esperado` | `isBalanced` / `openers` / `expected` |
| Cola | `ColaEnlazada` | `LinkedQueue` |
| Cola | `encolar` / `desencolar` / `frente()` | `enqueue` / `dequeue` / `front()` |
| Cola | `primero` / `ultimo` (punteros de `ColaEnlazada`) | `head` / `tail` (no `front`, que es el método) |
| Cola | `usarQueue` / `josefo` / `ronda` / `cola` (variable) | `useQueue` / `josephus` / `circle` / `queue` |
| Cola | `fondo()` (ejercicio) / `inicio` / `fin` (arreglo circular) | `back()` / `start` / `end` |
| Ordenamientos elementales | `estaOrdenado` / `huboIntercambio` / `minimo` (índice) | `isSorted` / `swapped` / `minIndex` |
| Ordenamientos elementales | `clave` / `salto` (shell sort) | `key` / `gap` |
| Ordenamientos elementales | comparaciones / intercambios / desplazamientos / escrituras (contadores) | comparisons / swaps / shifts / writes |
| Merge sort y quicksort | `mezclar` / `mergeSortIterativo` / `ancho` | `merge` / `iterativeMergeSort` / `width` |
| Merge sort y quicksort | `particionar` / `particionarAleatorio` / `quickSortAleatorio` / `pivote` | `partition` / `randomPartition` / `randomQuickSort` / `pivot` |
| Merge sort y quicksort | `izq` / `medio` / `der` (rango de mergeSort) | `left` / `mid` / `right` |
| Merge sort y quicksort | `bajo` / `alto` (rango de quickSort) | `low` / `high` |
| Merge sort y quicksort | `aux` (vector temporal de `mezclar`) | `aux` (se entiende en inglés: *auxiliary*) |
| Ordenamientos sin comparaciones | `contarYReescribir` / `ordenarPorDigito` | `countAndRewrite` / `sortByDigit` |
| Ordenamientos sin comparaciones | `conteo` / `salida` / `valor` | `count` / `output` / `value` |
| Ordenamientos sin comparaciones | `maximo` (valor más grande permitido) | `maxValue` (no `max`, que choca con `std::max`) |
| Ordenamientos sin comparaciones | `cubeta` (vector de cubetas) / `cubetas` (cantidad) | `buckets` / `numBuckets` |
| Ordenamientos sin comparaciones | `quickSortAleatorio` (en la carrera) | `randomQuickSort` |
| Montículo | `mayor` / `menor` (hijo elegido en heapify) | `largest` / `smallest` |
| Montículo | `padre` / `raiz` (valor que devuelve extract) | `parent` / `root` |
| Montículo | `maxHeapify`, `buildMaxHeap`, `insertMax`, `extractMax`, `maximum`… | iguales (ya estaban en inglés) |
| Tabla hash | `TablaHashEncadenada` / `TablaHashAbierta` | `ChainedHashTable` / `OpenAddressingHashTable` |
| Tabla hash | `hashDivision` / `hashMultiplicacion` / `hashCuadradoMedio` / `hashPlegado` | `divisionHash` / `multiplicationHash` / `midSquareHash` / `foldingHash` |
| Tabla hash | `hashSumaLetras` / `hashPolinomial` | `letterSumHash` / `polynomialHash` |
| Tabla hash | `insertar` / `buscar` / `eliminar` / `posicion` / `factorCarga` | `insert` / `find` / `remove` / `position` / `loadFactor` |
| Tabla hash | `clave` / `claves` / `tabla` / `indice` / `nueva` / `nuevoTamano` / `siguiente` (variable de `rehash`) | `key` / `keys` / `table` / `index` / `newTable` / `newSize` / `nextNode` |
| Tabla hash | `Estado { Vacia, Ocupada, Borrada }` / `estados` / lápida | `State { Empty, Occupied, Deleted }` / `states` / tombstone |
| Tabla hash | `Sondeo { Lineal, Cuadratico, DobleHash }` / `sondeo` / `paso` (doble hash) | `Probing { Linear, Quadratic, DoubleHash }` / `probing` / `step` |
| Tabla hash | `esPrimo` / `siguientePrimo` / `siNo` | `isPrime` / `nextPrime` / `yesNo` |
| Tabla hash | `amor`, `roma`, `mora`, `ramo` (anagramas que chocan con la suma de letras) | `listen`, `silent`, `enlist`, `tinsel` |
| Búsqueda binaria | `busquedaBinaria` / `busquedaRecursiva` / `contarApariciones` / `raizEntera` | `binarySearch` / `recursiveSearch` / `countOccurrences` / `integerSqrt` |
| Búsqueda binaria | `izq` / `medio` / `der` / `objetivo` | `left` / `mid` / `right` / `target` |
| Búsqueda binaria | `desde` / `hasta` (de `contarApariciones`) / `respuesta` | `start` / `end` / `answer` |
| Búsqueda binaria | `desordenado` / `propio` | `unsorted` / `own` |
| Árbol binario de búsqueda | `ArbolBinarioBusqueda` / `buscar` / `insertar` / `eliminar` | `BinarySearchTree` / `find` / `insert` / `remove` |
| Árbol binario de búsqueda | `recorridoInorden` / `recorridoPreorden` / `recorridoPostorden` (y `inorden`, `preorden`, `postorden`) | `inorderTraversal` / `preorderTraversal` / `postorderTraversal` (y `inorder`, `preorder`, `postorder`) |
| Árbol binario de búsqueda | `raiz` / `padre` / `hijo` / `sucesor` / `padreSucesor` / `liberar` | `root` / `parent` / `child` / `successor` / `successorParent` / `destroy` |
| Árbol binario de búsqueda | `altura()` / `cantidad()` (método) / `tamano` (variable) / `salida` | `height()` / `size()` / `count` / `output` |
| Árbol AVL | `ArbolAVL` / `factorBalance` / `actualizarAltura` / `rebalancear` | `AVLTree` / `balanceFactor` / `updateHeight` / `rebalance` |
| Árbol AVL | `rotarDerecha` / `rotarIzquierda` / `insertarEn` / `eliminarDe` / `alturaTotal` | `rotateRight` / `rotateLeft` / `insertInto` / `removeFrom` / `treeHeight` |
| Árbol AVL | `arbol_avl_izq_menos_der.cpp` (la otra convención del factor) | `avl_tree_left_minus_right.cpp` |
| Árbol AVL | casos izquierda-izquierda, izquierda-derecha, derecha-derecha, derecha-izquierda | left-left, left-right, right-right, right-left |
| Representación de grafos | `GrafoMatriz` / `GrafoLista` / `matriz` / `adyacentes` / `dirigido` | `MatrixGraph` / `ListGraph` / `matrix` / `adjacent` / `directed` |
| Representación de grafos | `agregarArista` / `eliminarArista` / `hayArista` / `vecinos` / `validar` / `quitar` | `addEdge` / `removeEdge` / `hasEdge` / `neighbors` / `validate` / `eraseValue` |
| Representación de grafos | `cantidadVertices` / `mostrar` / `aristas` / `arcos` / lazo / grado | `vertexCount` / `show` / `edges` / `arcs` / self-loop / degree |
| Grafos | `Grafo` / `distancias` / `dfsRecursivo` / `visitar` / `contarComponentes` | `Graph` / `distances` / `recursiveDfs` / `visit` / `countComponents` |
| Grafos | `origen` / `visitado` / `orden` / `cola` / `pila` / `componentes` / `islas` | `source` / `visited` / `order` / `queue` / `stack` / `components` / `islands` |
