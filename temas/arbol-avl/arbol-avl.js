// Árbol AVL: altura y factor de balance, rotaciones, rebalancear, insertar y eliminar.
(function () {
  "use strict";

  const { el, tr } = DS;
  const SVG = "http://www.w3.org/2000/svg";
  const MAXIMO = 15; // límite solo para que la animación quepa en pantalla
  const PASO_X = 60; // entre dos nodos seguidos en inorden
  const ANCHO = 64;
  const ALTO = 42;
  const NIVEL = 60;
  const MARGEN = 14;
  const X_ARBOL = 92; // a la izquierda queda la variable raiz
  const Y_ARBOL = 30; // arriba quedan las marcas de los punteros
  const PASO_SALIDA = 40;
  const PARA_ELIMINAR = [50, 30, 75, 20, 45, 65, 85, 10, 55, 80, 95, 90];

  // Convención del factor de balance: "der-izq" (altura(der) − altura(izq), la de
  // ejemplos/cpp/arbol_avl.cpp) o "izq-der" (la de arbol_avl_izq_menos_der.cpp).
  // La elige el interruptor de la lección y se recuerda entre visitas.
  const PREFERENCIA_FB = "ds-avl-factor";
  let conv = "der-izq";
  try {
    if (localStorage.getItem(PREFERENCIA_FB) === "izq-der") conv = "izq-der";
  } catch (e) { /* sin almacenamiento: la de siempre */ }

  // Copia exacta de las funciones de ejemplos/cpp/arbol_avl.cpp y de
  // ejemplos/cpp/en/avl_tree.cpp.
  const CODIGO = tr({
    altura: `
      static int altura(Nodo* nodo) {
          return nodo == nullptr ? 0 : nodo->altura;
      }`,
    factorBalance: `
      static int factorBalance(Nodo* nodo) {
          return altura(nodo->der) - altura(nodo->izq);
      }`,
    rotarDerecha: `
      static Nodo* rotarDerecha(Nodo* y) {
          Nodo* x = y->izq;
          Nodo* t2 = x->der;
          x->der = y;
          y->izq = t2;
          actualizarAltura(y);
          actualizarAltura(x);
          return x;
      }`,
    rotarIzquierda: `
      static Nodo* rotarIzquierda(Nodo* x) {
          Nodo* y = x->der;
          Nodo* t2 = y->izq;
          y->izq = x;
          x->der = t2;
          actualizarAltura(x);
          actualizarAltura(y);
          return y;
      }`,
    rebalancear: `
      static Nodo* rebalancear(Nodo* nodo) {
          actualizarAltura(nodo);
          int balance = factorBalance(nodo);
          if (balance < -1) {  // cargado a la izquierda
              if (factorBalance(nodo->izq) > 0) {
                  nodo->izq = rotarIzquierda(nodo->izq);  // caso izquierda-derecha
              }
              return rotarDerecha(nodo);  // caso izquierda-izquierda
          }
          if (balance > 1) {  // cargado a la derecha
              if (factorBalance(nodo->der) < 0) {
                  nodo->der = rotarDerecha(nodo->der);  // caso derecha-izquierda
              }
              return rotarIzquierda(nodo);  // caso derecha-derecha
          }
          return nodo;  // ya estaba balanceado
      }`,
    insertar: `
      bool insertar(int valor) {
          int antes = tamano;
          raiz = insertarEn(raiz, valor);
          return tamano > antes;
      }`,
    insertarEn: `
      Nodo* insertarEn(Nodo* nodo, int valor) {
          if (nodo == nullptr) {
              tamano++;
              return new Nodo(valor);
          }
          if (valor < nodo->valor) {
              nodo->izq = insertarEn(nodo->izq, valor);
          } else if (valor > nodo->valor) {
              nodo->der = insertarEn(nodo->der, valor);
          } else {
              return nodo;  // ya estaba: no cambia nada
          }
          return rebalancear(nodo);
      }`,
    eliminar: `
      bool eliminar(int valor) {
          int antes = tamano;
          raiz = eliminarDe(raiz, valor);
          return tamano < antes;
      }`,
    eliminarDe: `
      Nodo* eliminarDe(Nodo* nodo, int valor) {
          if (nodo == nullptr) {
              return nullptr;  // no está
          }
          if (valor < nodo->valor) {
              nodo->izq = eliminarDe(nodo->izq, valor);
          } else if (valor > nodo->valor) {
              nodo->der = eliminarDe(nodo->der, valor);
          } else if (nodo->izq == nullptr || nodo->der == nullptr) {
              Nodo* hijo = (nodo->izq != nullptr) ? nodo->izq : nodo->der;
              delete nodo;  // hoja o un hijo: el hijo (o nullptr) ocupa su lugar
              tamano--;
              return hijo;
          } else {
              Nodo* sucesor = nodo->der;  // dos hijos: el menor del subárbol derecho
              while (sucesor->izq != nullptr) {
                  sucesor = sucesor->izq;
              }
              nodo->valor = sucesor->valor;
              nodo->der = eliminarDe(nodo->der, sucesor->valor);
          }
          return rebalancear(nodo);
      }`,
    buscar: `
      bool buscar(int valor) const {
          Nodo* actual = raiz;
          while (actual != nullptr) {
              if (valor == actual->valor) {
                  return true;
              }
              if (valor < actual->valor) {
                  actual = actual->izq;
              } else {
                  actual = actual->der;
              }
          }
          return false;
      }`,
    inorden: `
      void inorden(Nodo* nodo, std::vector<int>& salida) const {
          if (nodo == nullptr) {
              return;
          }
          inorden(nodo->izq, salida);
          salida.push_back(nodo->valor);
          inorden(nodo->der, salida);
      }`,
  }, {
    altura: `
      static int height(Node* node) {
          return node == nullptr ? 0 : node->height;
      }`,
    factorBalance: `
      static int balanceFactor(Node* node) {
          return height(node->right) - height(node->left);
      }`,
    rotarDerecha: `
      static Node* rotateRight(Node* y) {
          Node* x = y->left;
          Node* t2 = x->right;
          x->right = y;
          y->left = t2;
          updateHeight(y);
          updateHeight(x);
          return x;
      }`,
    rotarIzquierda: `
      static Node* rotateLeft(Node* x) {
          Node* y = x->right;
          Node* t2 = y->left;
          y->left = x;
          x->right = t2;
          updateHeight(x);
          updateHeight(y);
          return y;
      }`,
    rebalancear: `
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
      }`,
    insertar: `
      bool insert(int value) {
          int before = count;
          root = insertInto(root, value);
          return count > before;
      }`,
    insertarEn: `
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
      }`,
    eliminar: `
      bool remove(int value) {
          int before = count;
          root = removeFrom(root, value);
          return count < before;
      }`,
    eliminarDe: `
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
      }`,
    buscar: `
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
      }`,
    inorden: `
      void inorder(Node* node, std::vector<int>& output) const {
          if (node == nullptr) {
              return;
          }
          inorder(node->left, output);
          output.push_back(node->value);
          inorder(node->right, output);
      }`,
  });

  // Lo que cambia con la otra convención: copia exacta de las funciones de
  // ejemplos/cpp/arbol_avl_izq_menos_der.cpp y de
  // ejemplos/cpp/en/avl_tree_left_minus_right.cpp (el resto es igual).
  const CODIGO_IZQ_DER = tr({
    factorBalance: `
      static int factorBalance(Nodo* nodo) {
          return altura(nodo->izq) - altura(nodo->der);
      }`,
    rebalancear: `
      static Nodo* rebalancear(Nodo* nodo) {
          actualizarAltura(nodo);
          int balance = factorBalance(nodo);
          if (balance > 1) {  // cargado a la izquierda
              if (factorBalance(nodo->izq) < 0) {
                  nodo->izq = rotarIzquierda(nodo->izq);  // caso izquierda-derecha
              }
              return rotarDerecha(nodo);  // caso izquierda-izquierda
          }
          if (balance < -1) {  // cargado a la derecha
              if (factorBalance(nodo->der) > 0) {
                  nodo->der = rotarDerecha(nodo->der);  // caso derecha-izquierda
              }
              return rotarIzquierda(nodo);  // caso derecha-derecha
          }
          return nodo;  // ya estaba balanceado
      }`,
  }, {
    factorBalance: `
      static int balanceFactor(Node* node) {
          return height(node->left) - height(node->right);
      }`,
    rebalancear: `
      static Node* rebalance(Node* node) {
          updateHeight(node);
          int balance = balanceFactor(node);
          if (balance > 1) {  // heavy on the left
              if (balanceFactor(node->left) < 0) {
                  node->left = rotateLeft(node->left);  // left-right case
              }
              return rotateRight(node);  // left-left case
          }
          if (balance < -1) {  // heavy on the right
              if (balanceFactor(node->right) > 0) {
                  node->right = rotateRight(node->right);  // right-left case
              }
              return rotateLeft(node);  // right-right case
          }
          return node;  // it was already balanced
      }`,
  });

  // Nombre de cada función en el idioma de la página (las claves quedan en español).
  const F = tr({}, {
    altura: "height", factorBalance: "balanceFactor", rotarDerecha: "rotateRight", rotarIzquierda: "rotateLeft",
    rebalancear: "rebalance", insertar: "insert", insertarEn: "insertInto", eliminar: "remove", eliminarDe: "removeFrom",
    buscar: "find", actualizarAltura: "updateHeight", inorden: "inorder", recorridoInorden: "inorderTraversal",
  });
  const nombreF = (clave) => F[clave] || clave;

  // Nombres del C++ que se dibujan (variables, punteros y lados). Los estados
  // usan los de español y se traducen al pintar, así son iguales en los dos idiomas.
  const NOMBRES = {
    valor: "value", nodo: "node", hijo: "child", sucesor: "successor", cantidad: "size", altura: "height",
    antes: "before", actual: "current", raiz: "root", izq: "left", der: "right", nuevo: "newNode", salida: "output",
  };
  const ident = (k) => tr(k, NOMBRES[k] || k);
  const traducirVars = (vars) => Object.fromEntries(Object.entries(vars).map(([k, v]) => [ident(k), v]));

  // Los cuatro casos de rebalancear.
  const CASO_EN = { "izquierda-izquierda": "left-left", "izquierda-derecha": "left-right", "derecha-derecha": "right-right", "derecha-izquierda": "right-left" };
  const nombreCaso = (c) => tr(c, CASO_EN[c] || c);

  // ------------------------------------------------------------------
  // Estado: nodos { v, h, izq, der } por id, raiz y punteros locales
  // ------------------------------------------------------------------

  function nuevoNodo(s, v) {
    const id = `n${s.siguienteId++}`;
    s.nodos[id] = { v, h: 1, izq: null, der: null };
    return id;
  }

  const existe = (s, id) => id != null && !!s.nodos[id];
  const alt = (s, id) => (existe(s, id) ? s.nodos[id].h : 0);
  // Cuánto más alto es el lado izquierdo (positivo: cargado a la izquierda), con
  // cualquier convención. Las rotaciones se deciden con esto.
  const cargaIzq = (s, id) => alt(s, s.nodos[id].izq) - alt(s, s.nodos[id].der);
  const izqMenosDer = () => conv === "izq-der";
  // El factor de balance tal como lo calcula factorBalance en la convención elegida.
  const balanceDe = (s, id) => (izqMenosDer() ? 1 : -1) * cargaIzq(s, id);
  // Los dos lados en el orden en que factorBalance los resta.
  const ladosResta = () => (izqMenosDer() ? ["izq", "der"] : ["der", "izq"]);
  const formula = () => (izqMenosDer() ? tr("altura(izq) − altura(der)", "height(left) − height(right)") : tr("altura(der) − altura(izq)", "height(right) − height(left)"));
  // El factor de un nodo con k niveles de más a la izquierda (izq = true) o a la derecha.
  const factorCargado = (izq, k) => signo((izq === izqMenosDer() ? 1 : -1) * k);
  // La condición de rebalancear que detecta ese lado: "> 1" o "< −1".
  const condicionCargado = (izq) => (izq === izqMenosDer() ? "> 1" : "< −1");
  const val = (s, id) => s.nodos[id].v;
  const nombre = (s, id) => (id == null ? "nullptr" : existe(s, id) ? `${tr("nodo", "node")} ${val(s, id)}` : tr("liberado", "freed"));
  const signo = (b) => (b > 0 ? `+${b}` : b < 0 ? `−${-b}` : "0");
  const lado = (izq) => (izq ? tr("izquierda", "left") : tr("derecha", "right"));

  function recalcular(s, id) {
    const n = s.nodos[id];
    n.h = 1 + Math.max(alt(s, n.izq), alt(s, n.der));
  }

  function recalcularTodo(s, id) {
    if (id == null) return 0;
    const n = s.nodos[id];
    n.h = 1 + Math.max(recalcularTodo(s, n.izq), recalcularTodo(s, n.der));
    return n.h;
  }

  const cantidad = (s) => subarbol(s, s.raiz).length;
  function subarbol(s, id) {
    return existe(s, id) ? [id, ...subarbol(s, s.nodos[id].izq), ...subarbol(s, s.nodos[id].der)] : [];
  }

  function buscarDirecto(s, valor) {
    let a = s.raiz;
    while (a != null && s.nodos[a].v !== valor) a = valor < s.nodos[a].v ? s.nodos[a].izq : s.nodos[a].der;
    return a;
  }

  function inordenDirecto(s, id = s.raiz) {
    return existe(s, id) ? [...inordenDirecto(s, s.nodos[id].izq), s.nodos[id].v, ...inordenDirecto(s, s.nodos[id].der)] : [];
  }

  // Quién apunta a este nodo (sin contar a "excepto", que en una rotación también lo apunta).
  function padreDe(s, id, excepto) {
    for (const [p, n] of Object.entries(s.nodos)) {
      if (p === excepto) continue;
      if (n.izq === id) return { padre: p, lado: "izq" };
      if (n.der === id) return { padre: p, lado: "der" };
    }
    return { padre: null, lado: null };
  }

  // Rotación sin animar. "derecha" sube el hijo izquierdo; "izquierda", el derecho.
  function rotarDirecto(s, id, sentido) {
    const sube = sentido === "derecha" ? "izq" : "der";
    const otro = sube === "izq" ? "der" : "izq";
    const r = s.nodos[id][sube];
    s.nodos[id][sube] = s.nodos[r][otro];
    s.nodos[r][otro] = id;
    recalcular(s, id);
    recalcular(s, r);
    return r;
  }

  // Devuelve la raíz nueva y, en casos, el nombre del caso que hubo (si rotó).
  function rebalancearDirecto(s, id, casos) {
    recalcular(s, id);
    const b = cargaIzq(s, id);
    if (b > 1) {
      const doble = cargaIzq(s, s.nodos[id].izq) < 0;
      if (doble) s.nodos[id].izq = rotarDirecto(s, s.nodos[id].izq, "izquierda");
      if (casos) casos.push(doble ? "izquierda-derecha" : "izquierda-izquierda");
      return rotarDirecto(s, id, "derecha");
    }
    if (b < -1) {
      const doble = cargaIzq(s, s.nodos[id].der) > 0;
      if (doble) s.nodos[id].der = rotarDirecto(s, s.nodos[id].der, "derecha");
      if (casos) casos.push(doble ? "derecha-izquierda" : "derecha-derecha");
      return rotarDirecto(s, id, "izquierda");
    }
    return id;
  }

  function insertarAVL(s, id, v) {
    if (id == null) return nuevoNodo(s, v);
    const n = s.nodos[id];
    if (v < n.v) n.izq = insertarAVL(s, n.izq, v);
    else if (v > n.v) n.der = insertarAVL(s, n.der, v);
    else return id;
    return rebalancearDirecto(s, id);
  }

  // Inserta como en un ABB, sin rebalancear (para los árboles que muestran un desbalance).
  function insertarABB(s, v) {
    let padre = null;
    let a = s.raiz;
    while (a != null) {
      padre = a;
      a = v < s.nodos[a].v ? s.nodos[a].izq : s.nodos[a].der;
    }
    const id = nuevoNodo(s, v);
    if (padre == null) s.raiz = id;
    else s.nodos[padre][v < s.nodos[padre].v ? "izq" : "der"] = id;
    return id;
  }

  function vacio() {
    return { nodos: {}, raiz: null, siguienteId: 1, ptrs: {}, vis: {} };
  }

  // Un AVL armado con insertar (siempre balanceado).
  function estadoAVL(valores) {
    const s = vacio();
    for (const v of valores) s.raiz = insertarAVL(s, s.raiz, v);
    return s;
  }

  // Un ABB tal como queda con esos valores (puede estar desbalanceado). Con
  // "viejas", algunos nodos conservan la altura que tenían antes del último insertar.
  function estadoABB(valores, viejas) {
    const s = vacio();
    for (const v of valores) insertarABB(s, v);
    recalcularTodo(s, s.raiz);
    for (const [v, h] of Object.entries(viejas || {})) s.nodos[buscarDirecto(s, Number(v))].h = h;
    return s;
  }

  // Lo que se resalta en el paso que sigue (se borra al terminar cada operación).
  function ver(s, ctx, vis) {
    s.vis = Object.assign(ctx ? { pila: ctx.pila.slice(), enPila: ctx.enPila.slice() } : {}, vis);
  }

  function nuevoCtx(llamada) {
    return { pila: llamada ? [llamada] : [], enPila: [] };
  }

  // Engancha la raíz nueva de un subárbol donde estaba la vieja (lo hace quien llamó).
  function enganchar(s, viejo, nuevo) {
    delete s.sube;
    if (s.raiz === viejo) {
      s.raiz = nuevo;
      return "raiz";
    }
    const { padre, lado: l } = padreDe(s, viejo, nuevo);
    if (padre != null) s.nodos[padre][l] = nuevo;
    return padre != null ? tr(`el ${val(s, padre)}`, `${val(s, padre)}`) : "raiz";
  }

  // ------------------------------------------------------------------
  // factorBalance(nodo), con las dos llamadas a altura()
  // ------------------------------------------------------------------

  const NO_HAY = (valor) => tr(`No hay un nodo con el ${valor}. Elige uno de los valores del árbol.`, `There's no node with ${valor}. Choose one of the values in the tree.`);

  function animarFactorBalance(s, valor, paso) {
    const C = "factorBalance";
    const id = buscarDirecto(s, valor);
    if (id == null) {
      ver(s, null, { error: true });
      paso(C, 1, NO_HAY(valor), "error");
      return;
    }
    const n = s.nodos[id];
    s.ptrs = { nodo: id };
    ver(s, null, { vars: { nodo: nombre(s, id) }, activo: id });
    paso(C, 2, tr(`factorBalance(${n.v}): compara la altura de sus dos subárboles.`, `balanceFactor(${n.v}): compares the height of its two subtrees.`));
    const medir = (l) => {
      const hijo = n[l];
      s.ptrs = { nodo: hijo };
      const regla = { de: hijo, lado: l, h: alt(s, hijo) };
      ver(s, null, {
        vars: { nodo: nombre(s, hijo) },
        sub: { ids: subarbol(s, hijo), lado: l },
        reglas: [regla],
        hueco: hijo == null ? { padre: id, lado: l } : null,
        activo: hijo,
        leida: hijo,
      });
      paso("altura", 2, hijo == null
        ? tr(`altura(nodo->${l}): es nullptr, no hay subárbol ${l === "izq" ? "izquierdo" : "derecho"}. Su altura es 0.`,
          `height(node->${ident(l)}): it's nullptr, there's no ${l === "izq" ? "left" : "right"} subtree. Its height is 0.`)
        : tr(`altura(nodo->${l}): el ${val(s, hijo)} tiene guardada su altura, ${alt(s, hijo)}. No hace falta recorrer su subárbol: O(1).`,
          `height(node->${ident(l)}): ${val(s, hijo)} has its height stored, ${alt(s, hijo)}. There's no need to walk its subtree: O(1).`));
      return regla;
    };
    // En el orden de la resta: altura(nodo->der) - altura(nodo->izq), o al revés.
    const [l1, l2] = ladosResta();
    const nombreLado = (l) => lado(l === "izq");
    const r1 = medir(l1);
    s.ptrs = { nodo: id };
    ver(s, null, { vars: { nodo: nombre(s, id), [nombreLado(l1)]: r1.h }, activo: id, reglas: [r1], sub: { ids: subarbol(s, n[l1]), lado: l1 } });
    paso(C, 2, tr(`La ${nombreLado(l1)} mide ${r1.h}. Ahora la ${nombreLado(l2)}.`, `The ${nombreLado(l1)} one measures ${r1.h}. Now the ${nombreLado(l2)} one.`));
    const r2 = medir(l2);
    s.ptrs = { nodo: id };
    const b = r1.h - r2.h;
    s.fbVisibles = [...new Set([...(s.fbVisibles || []), id])];
    const malo = Math.abs(b) > 1;
    ver(s, null, {
      vars: { nodo: nombre(s, id), [nombreLado(l1)]: r1.h, [nombreLado(l2)]: r2.h },
      activo: id,
      reglas: [r1, r2],
      salida: signo(b),
      malo,
      fbNuevo: id,
      error: malo,
    });
    paso(C, 2, malo
      ? tr(`Devuelve ${r1.h} − ${r2.h} = ${signo(b)}. ¡Se pasa de ±1! Con este nodo el árbol no es AVL: un lado es ${Math.abs(b)} niveles más alto que el otro.`,
        `It returns ${r1.h} − ${r2.h} = ${signo(b)}. It goes past ±1! With this node the tree isn't AVL: one side is ${Math.abs(b)} levels taller than the other.`)
      : tr(`Devuelve ${r1.h} − ${r2.h} = ${signo(b)}. Está entre −1 y +1: este nodo cumple la regla AVL.`,
        `It returns ${r1.h} − ${r2.h} = ${signo(b)}. It's between −1 and +1: this node follows the AVL rule.`), malo ? "error" : "exito");
  }

  // ------------------------------------------------------------------
  // rotarDerecha(y) y rotarIzquierda(x)
  // ------------------------------------------------------------------

  // Anima la rotación y devuelve la raíz nueva del subárbol (o null si no se puede).
  // Si "engancha" es true, quien llamó (la raíz o el padre) apunta al nuevo al volver.
  function animarRotacion(s, id, sentido, paso, ctx, engancha) {
    const C = sentido === "derecha" ? "rotarDerecha" : "rotarIzquierda";
    const S = sentido === "derecha" ? "izq" : "der"; // el hijo que sube
    const O = S === "izq" ? "der" : "izq";
    const P = sentido === "derecha" ? "y" : "x"; // nombres de las variables del C++
    const R = sentido === "derecha" ? "x" : "y";
    const y = id;
    const vy = val(s, y);
    ctx.pila.push(`${nombreF(C)}(${vy})`);
    const vars = (extra) => Object.assign({ [P]: nombre(s, y) }, extra);
    s.congelado = posiciones(s).pos; // mientras cambian los punteros, el dibujo queda quieto
    const r = s.nodos[y][S];
    // Hasta actualizarAltura, las alturas de los dos no sirven: su balance no se muestra.
    s.fbOcultos = [y, r];
    if (r == null) {
      s.ptrs = { [P]: y, [R]: null };
      ver(s, ctx, { vars: vars({ [R]: "nullptr" }), activo: y, hueco: { padre: y, lado: S, malo: true }, error: true });
      paso(C, 2, tr(`${R} = ${P}->${S}, que es nullptr: no hay hijo que pueda subir. Por eso rebalancear solo rota ${sentido === "derecha" ? "a la derecha cuando el lado izquierdo" : "a la izquierda cuando el lado derecho"} es el más alto.`,
        `${R} = ${P}->${ident(S)}, which is nullptr: there's no child that can move up. That's why rebalance only rotates ${sentido === "derecha" ? "right when the left side" : "left when the right side"} is the taller one.`), "error");
      delete s.congelado;
      delete s.fbOcultos;
      ctx.pila.pop();
      return null;
    }
    const vr = val(s, r);
    s.ptrs = { [P]: y, [R]: r };
    ver(s, ctx, { vars: vars({ [R]: nombre(s, r) }), cambio: [R], activo: r, flecha: `${y}:${S}` });
    paso(C, 2, tr(`${R} = ${P}->${S}: el ${vr} es el que va a subir, y el ${vy} va a bajar a su ${lado(O === "izq")}.`,
      `${R} = ${P}->${ident(S)}: ${vr} is the one that will move up, and ${vy} will move down to its ${lado(O === "izq")}.`));

    const t2 = s.nodos[r][O];
    const t2s = subarbol(s, t2);
    s.ptrs.t2 = t2;
    const [menor, mayor] = sentido === "derecha" ? [vr, vy] : [vy, vr];
    const entre = tr(`mayor que ${menor} y menor que ${mayor}`, `larger than ${menor} and smaller than ${mayor}`);
    ver(s, ctx, { vars: vars({ [R]: nombre(s, r), t2: nombre(s, t2) }), cambio: ["t2"], t2: t2s, flecha: `${r}:${O}`, hueco: t2 == null ? { padre: r, lado: O } : null });
    paso(C, 3, t2 == null
      ? tr(`t2 = ${R}->${O}, que es nullptr: no hay subárbol en el medio.`, `t2 = ${R}->${ident(O)}, which is nullptr: there's no subtree in the middle.`)
      : tr(`t2 = ${R}->${O}: el subárbol del ${val(s, t2)} es ${entre}. Es el único que va a cambiar de padre.`,
        `t2 = ${R}->${ident(O)}: the subtree of ${val(s, t2)} is ${entre}. It's the only one that will change parent.`));

    s.nodos[r][O] = y;
    ver(s, ctx, { vars: vars({ [R]: nombre(s, r), t2: nombre(s, t2) }), t2: t2s, flecha: `${r}:${O}`, apuntado: `${r}:${O}`, activo: y });
    paso(C, 4, tr(`${R}->${O} = ${P}: el ${vr} ahora apunta al ${vy}. Por un momento se apuntan entre los dos; la línea siguiente lo arregla.`,
      `${R}->${ident(O)} = ${P}: ${vr} now points to ${vy}. For a moment they point to each other; the next line fixes it.`));

    s.nodos[y][S] = t2;
    delete s.congelado;
    s.sube = { viejo: y, nuevo: r };
    ver(s, ctx, { vars: vars({ [R]: nombre(s, r), t2: nombre(s, t2) }), t2: t2s, flecha: t2 == null ? null : `${y}:${S}`, apuntado: `${y}:${S}`, activo: r });
    paso(C, 5, t2 == null
      ? tr(`${P}->${S} = t2 (nullptr). Listo: el ${vr} quedó arriba del ${vy}. Fíjate que nadie se movió a los lados: el inorden es el mismo.`,
        `${P}->${ident(S)} = t2 (nullptr). Done: ${vr} ended up above ${vy}. Notice that nobody moved sideways: the inorder is the same.`)
      : tr(`${P}->${S} = t2: el ${val(s, t2)} cambia de padre. El ${vr} quedó arriba del ${vy} y nadie se movió a los lados: el inorden es el mismo.`,
        `${P}->${ident(S)} = t2: ${val(s, t2)} changes parent. ${vr} ended up above ${vy} and nobody moved sideways: the inorder is the same.`));

    const hy = s.nodos[y].h;
    recalcular(s, y);
    s.fbOcultos = [r];
    ver(s, ctx, { vars: vars({ [R]: nombre(s, r) }), cambioH: [y], activo: y });
    paso(C, 6, tr(`actualizarAltura(${P}): primero el ${vy}, que ahora está abajo. ${hy === s.nodos[y].h ? `Sigue en ${hy}.` : `Su altura pasa de ${hy} a ${s.nodos[y].h}.`}`,
      `updateHeight(${P}): first ${vy}, which is now below. ${hy === s.nodos[y].h ? `It stays at ${hy}.` : `Its height goes from ${hy} to ${s.nodos[y].h}.`}`));

    const hr = s.nodos[r].h;
    recalcular(s, r);
    delete s.fbOcultos;
    ver(s, ctx, { vars: vars({ [R]: nombre(s, r) }), cambioH: [r], activo: r });
    paso(C, 7, tr(`actualizarAltura(${R}): después el ${vr}, que usa la altura nueva del ${vy}. ${hr === s.nodos[r].h ? `Sigue en ${hr}.` : `Pasa de ${hr} a ${s.nodos[r].h}.`}`,
      `updateHeight(${R}): then ${vr}, which uses ${vy}'s new height. ${hr === s.nodos[r].h ? `It stays at ${hr}.` : `It goes from ${hr} to ${s.nodos[r].h}.`}`));

    let quien = "";
    if (engancha) quien = enganchar(s, y, r);
    ver(s, ctx, { vars: vars({ [R]: nombre(s, r) }), salida: vr, encontrado: r, flecha: engancha ? (quien === "raiz" ? "raiz" : null) : null });
    paso(C, 8, engancha
      ? tr(`return ${R}: devuelve el ${vr}, la raíz nueva de este subárbol, y quien llamó lo engancha (${quien === "raiz" ? "raiz" : `${quien}`} apunta al ${vr}). Solo cambiaron 3 punteros: O(1).`,
        `return ${R}: it returns ${vr}, the new root of this subtree, and the caller hooks it in (${quien === "raiz" ? "root" : quien} points to ${vr}). Only 3 pointers changed: O(1).`)
      : tr(`return ${R}: devuelve el ${vr}, la raíz nueva de este subárbol. Quien llamó todavía apunta al ${vy}: lo arregla con lo que devuelve.`,
        `return ${R}: it returns ${vr}, the new root of this subtree. The caller still points to ${vy}: it fixes that with what's returned.`));
    ctx.pila.pop();
    return r;
  }

  // ------------------------------------------------------------------
  // rebalancear(nodo): los cuatro casos
  // ------------------------------------------------------------------

  function animarRebalancear(s, id, paso, ctx, engancha) {
    const C = "rebalancear";
    const n = s.nodos[id];
    ctx.pila.push(`${nombreF("rebalancear")}(${n.v})`);
    s.ptrs = { nodo: id };
    const h0 = n.h;
    recalcular(s, id);
    ver(s, ctx, { vars: { nodo: nombre(s, id) }, activo: id, cambioH: [id] });
    paso(C, 2, h0 === n.h
      ? tr(`actualizarAltura(nodo): el ${n.v} sigue con altura ${n.h} (1 + la mayor de sus hijos).`, `updateHeight(node): ${n.v} keeps height ${n.h} (1 + the larger of its children's).`)
      : tr(`actualizarAltura(nodo): el ${n.v} pasa de altura ${h0} a ${n.h} (1 + la mayor de sus hijos).`, `updateHeight(node): ${n.v} goes from height ${h0} to ${n.h} (1 + the larger of its children's).`));

    const b = balanceDe(s, id);
    // En el orden de la resta de factorBalance.
    const reglas = ladosResta().map((l) => ({ de: n[l], lado: l, h: alt(s, n[l]) }));
    ver(s, ctx, { vars: { nodo: nombre(s, id), balance: signo(b) }, cambio: ["balance"], activo: id, reglas, fbNuevo: id });
    const desbalanceado = Math.abs(b) > 1;
    if (!desbalanceado) {
      paso(C, 3, tr(`balance = ${reglas[0].h} − ${reglas[1].h} = ${signo(b)}: está entre −1 y +1.`, `balance = ${reglas[0].h} − ${reglas[1].h} = ${signo(b)}: it's between −1 and +1.`));
      ver(s, ctx, { vars: { nodo: nombre(s, id), balance: signo(b) }, salida: n.v, encontrado: id });
      paso(C, 16, tr(`No hace falta rotar: devuelve el mismo nodo, el ${n.v}.`, `There's no need to rotate: it returns the same node, ${n.v}.`), engancha ? "exito" : "");
      ctx.pila.pop();
      return id;
    }
    const izq = cargaIzq(s, id) > 0;
    paso(C, 3, tr(`balance = ${reglas[0].h} − ${reglas[1].h} = ${signo(b)}. ¡Se pasó! El lado ${izq ? "izquierdo" : "derecho"} es 2 niveles más alto.`,
      `balance = ${reglas[0].h} − ${reglas[1].h} = ${signo(b)}. It went past! The ${izq ? "left" : "right"} side is 2 levels taller.`), "error");

    const S = izq ? "izq" : "der";
    const hijo = n[S];
    const bh = balanceDe(s, hijo);
    // Zigzag: el hijo está cargado hacia el lado contrario.
    const doble = izq ? cargaIzq(s, hijo) < 0 : cargaIzq(s, hijo) > 0;
    const caso = izq ? (doble ? "izquierda-derecha" : "izquierda-izquierda") : (doble ? "derecha-izquierda" : "derecha-derecha");
    ver(s, ctx, { vars: { nodo: nombre(s, id), balance: signo(b) }, activo: id, caso });
    paso(C, izq ? 4 : 10, tr(`balance ${condicionCargado(izq)}: cargado a la ${lado(izq)}. Hay que subir a su hijo ${izq ? "izquierdo" : "derecho"}, el ${val(s, hijo)}.`,
      `balance ${condicionCargado(izq)}: heavy on the ${lado(izq)}. Its ${izq ? "left" : "right"} child, ${val(s, hijo)}, has to move up.`));

    ver(s, ctx, { vars: { nodo: nombre(s, id), balance: signo(b) }, activo: hijo, fbNuevo: hijo, flecha: `${id}:${S}`, caso });
    paso(C, izq ? 5 : 11, doble
      ? tr(`factorBalance(nodo->${S}) = ${signo(bh)}: el ${val(s, hijo)} está cargado hacia adentro, en zigzag (caso ${caso}). Si subiera así, el zigzag quedaría del otro lado: primero hay que enderezarlo.`,
        `balanceFactor(node->${ident(S)}) = ${signo(bh)}: ${val(s, hijo)} is heavy toward the inside, in a zigzag (${nombreCaso(caso)} case). If it moved up like this, the zigzag would end up on the other side: first it has to be straightened.`)
      : tr(`factorBalance(nodo->${S}) = ${signo(bh)}: el ${val(s, hijo)} está cargado hacia el mismo lado, en línea recta (caso ${caso}). Basta una rotación.`,
        `balanceFactor(node->${ident(S)}) = ${signo(bh)}: ${val(s, hijo)} is heavy toward the same side, in a straight line (${nombreCaso(caso)} case). One rotation is enough.`));

    if (doble) {
      const r1 = animarRotacion(s, hijo, izq ? "izquierda" : "derecha", paso, ctx, false);
      n[S] = r1;
      delete s.sube;
      s.ptrs = { nodo: id };
      ver(s, ctx, { vars: { nodo: nombre(s, id) }, flecha: `${id}:${S}`, apuntado: `${id}:${S}`, activo: r1, caso });
      paso(C, izq ? 6 : 12, tr(`nodo->${S} = el ${val(s, r1)}: el zigzag quedó en línea recta. Ahora es un caso ${izq ? "izquierda-izquierda" : "derecha-derecha"}.`,
        `node->${ident(S)} = ${val(s, r1)}: the zigzag became a straight line. Now it's a ${izq ? "left-left" : "right-right"} case.`));
    }

    s.ptrs = { nodo: id };
    ver(s, ctx, { vars: { nodo: nombre(s, id) }, activo: id, flecha: `${id}:${S}`, caso });
    paso(C, izq ? 8 : 14, tr(`return ${izq ? "rotarDerecha" : "rotarIzquierda"}(nodo): el ${val(s, n[S])} sube y el ${n.v} baja a su ${lado(!izq)}.`,
      `return ${izq ? "rotateRight" : "rotateLeft"}(node): ${val(s, n[S])} moves up and ${n.v} moves down to its ${lado(!izq)}.`));
    const r = animarRotacion(s, id, izq ? "derecha" : "izquierda", paso, ctx, false);

    let quien = "";
    if (engancha) quien = enganchar(s, id, r);
    s.ptrs = { nodo: id };
    ver(s, ctx, { vars: { nodo: nombre(s, id) }, salida: val(s, r), encontrado: r, flecha: quien === "raiz" ? "raiz" : null, caso });
    paso(C, izq ? 8 : 14, engancha
      ? tr(`rebalancear devuelve el ${val(s, r)} y ${quien === "raiz" ? "raiz" : quien} apunta a él. ${doble ? "Dos rotaciones" : "Una rotación"} y todos quedaron entre −1 y +1.`,
        `rebalance returns ${val(s, r)} and ${quien === "raiz" ? "root" : quien} points to it. ${doble ? "Two rotations" : "One rotation"} and all of them ended up between −1 and +1.`)
      : tr(`rebalancear devuelve el ${val(s, r)}, la raíz nueva de este subárbol: ${doble ? "dos rotaciones" : "una rotación"} y todos quedaron entre −1 y +1.`,
        `rebalance returns ${val(s, r)}, the new root of this subtree: ${doble ? "two rotations" : "one rotation"} and all of them ended up between −1 and +1.`), engancha ? "exito" : "");
    ctx.pila.pop();
    return r;
  }

  // ------------------------------------------------------------------
  // insertar(valor) e insertarEn(nodo, valor), recursivo
  // ------------------------------------------------------------------

  function limite(s, clave, linea, paso) {
    ver(s, null, { error: true });
    paso(clave, linea, tr(`Para que quepa en pantalla, el árbol llega hasta ${MAXIMO} nodos. Elimina alguno o pulsa Reiniciar.`,
      `So that it fits on screen, the tree goes up to ${MAXIMO} nodes. Remove some or press Reset.`), "error");
  }

  // Lo que hacen insertarEn y eliminarDe al final: return rebalancear(nodo).
  // Si no hay que rotar, la llamada se resume en un paso.
  function alVolver(s, id, C, linea, nivel, ctx, paso, vars) {
    const n = s.nodos[id];
    const h0 = n.h;
    const hNueva = 1 + Math.max(alt(s, n.izq), alt(s, n.der));
    const b = balanceDe(s, id);
    if (Math.abs(b) <= 1) {
      recalcular(s, id);
      s.ptrs = { nodo: id };
      ver(s, ctx, { nivel, vars: vars(), activo: id, cambioH: [id], fbNuevo: id });
      paso(C, linea, tr(`return rebalancear(nodo): el ${n.v} ${h0 === hNueva ? `sigue con altura ${hNueva}` : `pasa de altura ${h0} a ${hNueva}`} y su balance es ${signo(b)}. No hay que rotar.${h0 === hNueva ? " Como su altura no cambió, más arriba nadie cambiará." : ""}`,
        `return rebalance(node): ${n.v} ${h0 === hNueva ? `keeps height ${hNueva}` : `goes from height ${h0} to ${hNueva}`} and its balance is ${signo(b)}. No rotation needed.${h0 === hNueva ? " Since its height didn't change, nothing further up will change." : ""}`));
      ctx.pila.pop();
      return id;
    }
    const r = animarRebalancear(s, id, paso, ctx, false);
    s.ptrs = { nodo: id };
    ver(s, ctx, { nivel, vars: vars(), activo: r });
    paso(C, linea, tr(`rebalancear devolvió el ${val(s, r)}: esta llamada lo devuelve a quien la llamó.`, `rebalance returned ${val(s, r)}: this call returns it to its caller.`));
    ctx.pila.pop();
    return r;
  }

  function recInsertar(s, id, valor, padre, l, nivel, ctx, paso) {
    const C = "insertarEn";
    ctx.pila.push(`${nombreF("insertarEn")}(${id == null ? "nullptr" : val(s, id)})`);
    s.ptrs = { nodo: id };
    const vars = () => ({ valor, nodo: nombre(s, id) });
    if (id == null) {
      ver(s, ctx, { nivel, vars: vars(), hueco: padre == null ? { raiz: true } : { padre, lado: l } });
      paso(C, 2, tr(`nodo es nullptr: aquí va el ${valor}.`, `node is nullptr: ${valor} goes here.`));
      const nuevo = nuevoNodo(s, valor);
      s.nodos[nuevo].colgar = { padre, lado: l };
      s.ptrs = { nuevo };
      ver(s, ctx, { nivel, vars: vars(), nuevo, fbNuevo: nuevo });
      paso(C, 4, tr(`tamano++ y return new Nodo(${valor}): nace con altura 1 y sin hijos. Todavía nadie lo apunta: lo engancha quien llamó, con lo que devuelve.`,
        `count++ and return new Node(${valor}): it's born with height 1 and no children. Nobody points to it yet: the caller hooks it in, with what's returned.`));
      ctx.pila.pop();
      return nuevo;
    }
    const n = s.nodos[id];
    if (valor === n.v) {
      ver(s, ctx, { nivel, vars: vars(), encontrado: id, error: true });
      paso(C, 11, tr(`${valor} == ${n.v}: ya está. return nodo, sin cambiar nada (no se aceptan repetidos, como std::set).`,
        `${valor} == ${n.v}: it's already there. return node, without changing anything (duplicates aren't accepted, like std::set).`), "error");
      ctx.pila.pop();
      return id;
    }
    const S = valor < n.v ? "izq" : "der";
    ver(s, ctx, { nivel, vars: vars(), activo: id, flecha: `${id}:${S}` });
    paso(C, S === "izq" ? 7 : 9, tr(`${valor} ${S === "izq" ? "<" : ">"} ${n.v}: baja por la ${lado(S === "izq")}. El ${n.v} queda esperando: al volver revisará su balance.`,
      `${valor} ${S === "izq" ? "<" : ">"} ${n.v}: it goes down the ${lado(S === "izq")}. ${n.v} is left waiting: on the way back it will check its balance.`));
    ctx.enPila.push(id);
    const r = recInsertar(s, n[S], valor, id, S, nivel + 1, ctx, paso);
    ctx.enPila.pop();
    s.ptrs = { nodo: id };
    if (r !== n[S]) {
      const eraNuevo = !!s.nodos[r].colgar;
      delete s.nodos[r].colgar;
      n[S] = r;
      delete s.sube;
      ver(s, ctx, { nivel, vars: vars(), activo: id, flecha: `${id}:${S}`, apuntado: `${id}:${S}` });
      paso(C, S === "izq" ? 7 : 9, eraNuevo
        ? tr(`nodo->${S} = el nodo nuevo: el ${n.v} lo engancha como hoja.`, `node->${ident(S)} = the new node: ${n.v} hooks it in as a leaf.`)
        : tr(`nodo->${S} = el ${val(s, r)}: abajo hubo una rotación, y el ${n.v} apunta a la raíz nueva de ese subárbol.`,
          `node->${ident(S)} = ${val(s, r)}: there was a rotation below, and ${n.v} points to the new root of that subtree.`));
    }
    return alVolver(s, id, C, 13, nivel, ctx, paso, vars);
  }

  function animarInsertar(s, valor, paso) {
    const yaEsta = buscarDirecto(s, valor) != null;
    if (!yaEsta && cantidad(s) >= MAXIMO) {
      limite(s, "insertar", 3, paso);
      return;
    }
    const ctx = nuevoCtx(`${nombreF("insertar")}(${valor})`);
    const antes = cantidad(s);
    s.ptrs = {};
    ver(s, ctx, { vars: { valor, antes }, flecha: "raiz" });
    paso("insertar", 3, tr(`raiz = insertarEn(raiz, ${valor}): la recursión baja desde la raíz y, al volver, devuelve la raíz (quizás nueva) del árbol.`,
      `root = insertInto(root, ${valor}): the recursion goes down from the root and, on the way back, returns the (maybe new) root of the tree.`));
    const r = recInsertar(s, s.raiz, valor, null, null, 1, ctx, paso);
    const cambio = r !== s.raiz;
    if (s.nodos[r].colgar) delete s.nodos[r].colgar;
    s.raiz = r;
    delete s.sube;
    s.ptrs = {};
    ver(s, ctx, { vars: { valor, antes }, flecha: "raiz", apuntadoRaiz: true });
    paso("insertar", 3, cambio
      ? tr(`De vuelta en insertar: raiz = el ${val(s, r)}. ${antes === 0 ? "Es el primer nodo." : "Hubo una rotación en la raíz: la raíz cambió."}`,
        `Back in insert: root = ${val(s, r)}. ${antes === 0 ? "It's the first node." : "There was a rotation at the root: the root changed."}`)
      : tr(`De vuelta en insertar: raiz sigue siendo el ${val(s, r)}.`, `Back in insert: root is still ${val(s, r)}.`));
    const ok = cantidad(s) > antes;
    ver(s, ctx, { vars: { cantidad: cantidad(s), altura: alt(s, s.raiz) }, salida: ok ? "true" : "false", error: !ok });
    paso("insertar", 4, ok
      ? tr(`tamano > antes: devuelve true. ${cantidad(s)} nodos y altura ${alt(s, s.raiz)}; inorden: ${inordenDirecto(s).join(", ")}.`,
        `count > before: it returns true. ${cantidad(s)} nodes and height ${alt(s, s.raiz)}; inorder: ${inordenDirecto(s).join(", ")}.`)
      : tr(`tamano no cambió: el ${valor} ya estaba. Devuelve false.`, `count didn't change: ${valor} was already there. It returns false.`), ok ? "exito" : "error");
  }

  // Inserta de un paso (y rota en otro): para armar árboles grandes rápido.
  function insertarRapido(s, valor, paso) {
    const C = "insertar";
    if (buscarDirecto(s, valor) != null) {
      ver(s, null, { error: true });
      paso(C, 4, tr(`insertar(${valor}): ya estaba, devuelve false.`, `insert(${valor}): it was already there, it returns false.`), "error");
      return;
    }
    if (cantidad(s) >= MAXIMO) {
      limite(s, C, 3, paso);
      return;
    }
    const camino = [];
    for (let a = s.raiz; a != null; a = valor < s.nodos[a].v ? s.nodos[a].izq : s.nodos[a].der) camino.push(a);
    const id = insertarABB(s, valor);
    for (let k = camino.length - 1; k >= 0; k--) recalcular(s, camino[k]);
    const malo = camino.slice().reverse().find((a) => Math.abs(balanceDe(s, a)) > 1);
    const info = () => ({ cantidad: cantidad(s), altura: alt(s, s.raiz) });
    ver(s, null, { vars: info(), nuevo: id, fbNuevo: malo || id });
    paso(C, 3, malo
      ? tr(`insertar(${valor}): baja hasta un nullptr y se cuelga como hoja. Al volver, el ${val(s, malo)} queda en ${signo(balanceDe(s, malo))}.`,
        `insert(${valor}): it goes down to a nullptr and hangs as a leaf. On the way back, ${val(s, malo)} ends up at ${signo(balanceDe(s, malo))}.`)
      : tr(`insertar(${valor}): baja hasta un nullptr y se cuelga como hoja. Al volver, todos siguen entre −1 y +1.`,
        `insert(${valor}): it goes down to a nullptr and hangs as a leaf. On the way back, all of them are still between −1 and +1.`));
    if (!malo) return;
    const vm = val(s, malo);
    const { padre, lado: l } = padreDe(s, malo);
    const casos = [];
    const r = rebalancearDirecto(s, malo, casos);
    if (padre == null) s.raiz = r;
    else s.nodos[padre][l] = r;
    for (let k = camino.indexOf(malo) - 1; k >= 0; k--) recalcular(s, camino[k]);
    const doble = casos[0] === "izquierda-derecha" || casos[0] === "derecha-izquierda";
    ver(s, null, { vars: info(), encontrado: r, caso: casos[0] });
    paso(C, 3, tr(`rebalancear(${vm}): caso ${casos[0]}, ${doble ? "dos rotaciones" : "una rotación"} y el ${val(s, r)} sube a su lugar. Altura ${alt(s, s.raiz)}.`,
      `rebalance(${vm}): ${nombreCaso(casos[0])} case, ${doble ? "two rotations" : "one rotation"} and ${val(s, r)} moves up to its place. Height ${alt(s, s.raiz)}.`));
  }

  // ------------------------------------------------------------------
  // eliminar(valor) y eliminarDe(nodo, valor), recursivo
  // ------------------------------------------------------------------

  function recEliminar(s, id, valor, padre, l, nivel, ctx, paso) {
    const C = "eliminarDe";
    ctx.pila.push(`${nombreF("eliminarDe")}(${id == null ? "nullptr" : val(s, id)})`);
    s.ptrs = { nodo: id };
    const vars = (extra) => Object.assign({ valor, nodo: nombre(s, id) }, extra);
    if (id == null) {
      ver(s, ctx, { nivel, vars: vars(), hueco: padre == null ? { raiz: true, malo: true } : { padre, lado: l, malo: true }, error: true });
      paso(C, 3, tr(`nodo es nullptr: el ${valor} no está. Devuelve nullptr (lo mismo que había) y nada cambia.`, `node is nullptr: ${valor} isn't there. It returns nullptr (the same as before) and nothing changes.`), "error");
      ctx.pila.pop();
      return null;
    }
    const n = s.nodos[id];
    if (valor !== n.v) {
      const S = valor < n.v ? "izq" : "der";
      ver(s, ctx, { nivel, vars: vars(), activo: id, flecha: `${id}:${S}` });
      paso(C, S === "izq" ? 6 : 8, tr(`${valor} ${S === "izq" ? "<" : ">"} ${n.v}: si está, está a la ${lado(S === "izq")}. El ${n.v} queda esperando para rebalancearse al volver.`,
        `${valor} ${S === "izq" ? "<" : ">"} ${n.v}: if it's there, it's to the ${lado(S === "izq")}. ${n.v} is left waiting to be rebalanced on the way back.`));
      ctx.enPila.push(id);
      const r = recEliminar(s, n[S], valor, id, S, nivel + 1, ctx, paso);
      ctx.enPila.pop();
      s.ptrs = { nodo: id };
      if (r !== n[S]) {
        const borrado = !existe(s, n[S]);
        n[S] = r;
        delete s.congelado;
        delete s.sube;
        ver(s, ctx, { nivel, vars: vars(), activo: id, flecha: r == null ? null : `${id}:${S}`, apuntado: `${id}:${S}` });
        paso(C, S === "izq" ? 6 : 8, r == null
          ? tr(`nodo->${S} = nullptr: el ${n.v} deja de apuntar a la memoria liberada.`, `node->${ident(S)} = nullptr: ${n.v} stops pointing to the freed memory.`)
          : borrado
            ? tr(`nodo->${S} = el ${val(s, r)}: el ${n.v} apunta al hijo que sube en lugar del nodo borrado.`, `node->${ident(S)} = ${val(s, r)}: ${n.v} points to the child that moves up instead of the deleted node.`)
            : tr(`nodo->${S} = el ${val(s, r)}: abajo hubo una rotación, y el ${n.v} apunta a la raíz nueva de ese subárbol.`,
              `node->${ident(S)} = ${val(s, r)}: there was a rotation below, and ${n.v} points to the new root of that subtree.`));
      }
      return alVolver(s, id, C, 22, nivel, ctx, paso, vars);
    }
    if (n.izq == null || n.der == null) {
      const hijo = n.izq != null ? n.izq : n.der;
      s.ptrs = { nodo: id, hijo };
      ver(s, ctx, { nivel, vars: vars({ hijo: nombre(s, hijo) }), cambio: ["hijo"], condenado: id, activo: hijo, hueco: hijo == null ? { padre: id, lado: "der" } : null });
      paso(C, 10, hijo == null
        ? tr(`¡Encontrado! El ${valor} es una hoja: hijo = nullptr.`, `Found! ${valor} is a leaf: child = nullptr.`)
        : tr(`¡Encontrado! El ${valor} tiene un solo hijo: hijo = el ${val(s, hijo)}, que subirá a su lugar con todo su subárbol.`,
          `Found! ${valor} has a single child: child = ${val(s, hijo)}, which will move up to its place with its whole subtree.`));
      s.congelado = posiciones(s).pos; // el dibujo queda quieto hasta que el padre se entere
      delete s.nodos[id];
      s.ptrs = { hijo };
      ver(s, ctx, { nivel, vars: vars({ hijo: nombre(s, hijo) }), activo: hijo });
      paso(C, 11, tr(`delete nodo: se libera su memoria. ${padre == null ? "raiz" : `El ${val(s, padre)}`} todavía apunta ahí (un puntero colgante): lo arregla con lo que devuelve esta llamada.`,
        `delete node: its memory is freed. ${padre == null ? "root" : val(s, padre)} still points there (a dangling pointer): it fixes that with what this call returns.`));
      ver(s, ctx, { nivel, vars: vars({ hijo: nombre(s, hijo) }), activo: hijo, salida: hijo == null ? "nullptr" : val(s, hijo) });
      paso(C, 13, tr(`tamano-- y return hijo: devuelve ${hijo == null ? "nullptr" : `el ${val(s, hijo)}`}.`, `count-- and return child: it returns ${hijo == null ? "nullptr" : val(s, hijo)}.`));
      ctx.pila.pop();
      return hijo;
    }

    // Dos hijos: el sucesor (el menor del subárbol derecho) toma su lugar.
    let suc = n.der;
    s.ptrs = { nodo: id, sucesor: suc };
    const varsSuc = () => vars({ sucesor: nombre(s, suc) });
    ver(s, ctx, { nivel, vars: varsSuc(), cambio: ["sucesor"], encontrado: id, activo: suc, flecha: `${id}:der` });
    paso(C, 15, tr(`¡Encontrado! El ${valor} tiene dos hijos: lo reemplaza su sucesor, el menor del subárbol derecho. sucesor = nodo->der.`,
      `Found! ${valor} has two children: its successor, the smallest in the right subtree, replaces it. successor = node->right.`));
    let vueltas = 0;
    while (s.nodos[suc].izq != null) {
      const antes = suc;
      suc = s.nodos[suc].izq;
      vueltas++;
      s.ptrs.sucesor = suc;
      ver(s, ctx, { nivel, vars: varsSuc(), cambio: ["sucesor"], activo: suc, flecha: `${antes}:izq`, vueltas: { 16: vueltas } });
      paso(C, 17, tr(`El ${val(s, antes)} tiene hijo izquierdo, algo todavía menor: sucesor = el ${val(s, suc)}.`, `${val(s, antes)} has a left child, something even smaller: successor = ${val(s, suc)}.`));
    }
    const viejo = n.v;
    n.v = s.nodos[suc].v;
    ver(s, ctx, { nivel, vars: varsSuc(), copia: { de: suc, a: id }, activo: id });
    paso(C, 19, tr(`nodo->valor = sucesor->valor: el ${n.v} se copia donde estaba el ${viejo}. Sigue en orden: es mayor que todo lo de la izquierda y menor que el resto de la derecha.`,
      `node->value = successor->value: ${n.v} is copied where ${viejo} was. It's still in order: it's larger than everything on the left and smaller than the rest on the right.`));
    ver(s, ctx, { nivel, vars: varsSuc(), activo: id, condenado: suc, flecha: `${id}:der` });
    paso(C, 20, tr(`Ahora hay que borrar el ${n.v} repetido de abajo: eliminarDe(nodo->der, ${n.v}). No tiene hijo izquierdo, así que es una hoja o tiene un hijo.`,
      `Now the duplicate ${n.v} below has to be deleted: removeFrom(node->right, ${n.v}). It has no left child, so it's a leaf or has one child.`));
    ctx.enPila.push(id);
    const r = recEliminar(s, n.der, n.v, id, "der", nivel + 1, ctx, paso);
    ctx.enPila.pop();
    s.ptrs = { nodo: id };
    if (r !== n.der) {
      const borrado = !existe(s, n.der);
      n.der = r;
      delete s.congelado;
      delete s.sube;
      ver(s, ctx, { nivel, vars: vars(), activo: id, flecha: r == null ? null : `${id}:der`, apuntado: `${id}:der` });
      paso(C, 20, r == null
        ? tr("nodo->der = nullptr: deja de apuntar a la memoria liberada.", "node->right = nullptr: it stops pointing to the freed memory.")
        : borrado
          ? tr(`nodo->der = el ${val(s, r)}: apunta al hijo que subió.`, `node->right = ${val(s, r)}: it points to the child that moved up.`)
          : tr(`nodo->der = el ${val(s, r)}: abajo hubo una rotación.`, `node->right = ${val(s, r)}: there was a rotation below.`));
    }
    return alVolver(s, id, C, 22, nivel, ctx, paso, vars);
  }

  function animarEliminar(s, valor, paso) {
    const ctx = nuevoCtx(`${nombreF("eliminar")}(${valor})`);
    const antes = cantidad(s);
    s.ptrs = {};
    ver(s, ctx, { vars: { valor, antes }, flecha: "raiz" });
    paso("eliminar", 3, tr(`raiz = eliminarDe(raiz, ${valor}): baja buscando el ${valor} y, al volver, cada nodo del camino se rebalancea.`,
      `root = removeFrom(root, ${valor}): it goes down looking for ${valor} and, on the way back, each node on the path is rebalanced.`));
    const r = recEliminar(s, s.raiz, valor, null, null, 1, ctx, paso);
    const cambio = r !== s.raiz;
    s.raiz = r;
    delete s.congelado;
    delete s.sube;
    s.ptrs = {};
    ver(s, ctx, { vars: { valor, antes }, flecha: r == null ? null : "raiz", apuntadoRaiz: true });
    paso("eliminar", 3, !cambio
      ? tr(`De vuelta en eliminar: raiz sigue siendo ${r == null ? "nullptr" : `el ${val(s, r)}`}.`, `Back in remove: root is still ${r == null ? "nullptr" : val(s, r)}.`)
      : r == null
        ? tr("De vuelta en eliminar: raiz = nullptr. El árbol quedó vacío.", "Back in remove: root = nullptr. The tree is now empty.")
        : tr(`De vuelta en eliminar: raiz = el ${val(s, r)}. La raíz cambió.`, `Back in remove: root = ${val(s, r)}. The root changed.`));
    const ok = cantidad(s) < antes;
    ver(s, ctx, { vars: { cantidad: cantidad(s), altura: alt(s, s.raiz) }, salida: ok ? "true" : "false", error: !ok });
    paso("eliminar", 4, ok
      ? tr(`tamano < antes: devuelve true. ${cantidad(s)} nodos y altura ${alt(s, s.raiz)}${cantidad(s) ? `; inorden: ${inordenDirecto(s).join(", ")}` : ""}.`,
        `count < before: it returns true. ${cantidad(s)} nodes and height ${alt(s, s.raiz)}${cantidad(s) ? `; inorder: ${inordenDirecto(s).join(", ")}` : ""}.`)
      : tr(`tamano no cambió: el ${valor} no estaba. Devuelve false.`, `count didn't change: ${valor} wasn't there. It returns false.`), ok ? "exito" : "error");
  }

  // ------------------------------------------------------------------
  // buscar(valor): igual que en un ABB
  // ------------------------------------------------------------------

  function animarBuscar(s, valor, paso) {
    const C = "buscar";
    let actual = s.raiz;
    const camino = [];
    const descartados = [];
    s.ptrs = { actual };
    const vars = () => ({ valor, actual: nombre(s, actual) });
    ver(s, null, { vars: vars(), flecha: "raiz", activo: actual });
    paso(C, 2, actual == null ? tr("actual = raiz, que es nullptr: el árbol está vacío.", "current = root, which is nullptr: the tree is empty.")
      : tr(`actual = raiz: empezamos en el ${val(s, actual)}.`, `current = root: we start at ${val(s, actual)}.`));
    let comparaciones = 0;
    while (actual != null) {
      const n = s.nodos[actual];
      comparaciones++;
      if (valor === n.v) {
        ver(s, null, { vars: vars(), camino, descartados, encontrado: actual, salida: "true" });
        paso(C, 5, tr(`¡${valor} == ${n.v}! Está. ${comparaciones} comparación(es): como mucho tantas como la altura, ${alt(s, s.raiz)}.`,
          `${valor} == ${n.v}! It's there. ${comparaciones} comparison(s): at most as many as the height, ${alt(s, s.raiz)}.`), "exito");
        s.ptrs = {};
        return;
      }
      const S = valor < n.v ? "izq" : "der";
      descartados.push(...subarbol(s, n[S === "izq" ? "der" : "izq"]));
      camino.push(actual);
      ver(s, null, { vars: vars(), camino, descartados, activo: actual, flecha: `${actual}:${S}` });
      paso(C, S === "izq" ? 7 : 9, tr(`${valor} ${S === "izq" ? "<" : ">"} ${n.v}: seguimos por la ${lado(S === "izq")} y el otro subárbol queda descartado.`,
        `${valor} ${S === "izq" ? "<" : ">"} ${n.v}: we continue to the ${lado(S === "izq")} and the other subtree is discarded.`));
      const padre = actual;
      actual = n[S];
      s.ptrs.actual = actual;
      ver(s, null, { vars: vars(), cambio: ["actual"], camino, descartados, activo: actual, hueco: actual == null ? { padre, lado: S } : null });
      paso(C, S === "izq" ? 8 : 10, actual == null ? tr(`actual = actual->${S}, que es nullptr.`, `current = current->${ident(S)}, which is nullptr.`)
        : tr(`actual = el ${val(s, actual)}.`, `current = ${val(s, actual)}.`));
      if (actual == null) {
        ver(s, null, { vars: vars(), camino, descartados, hueco: { padre, lado: S, malo: true }, salida: "false", error: true });
        paso(C, 13, tr(`${valor} no está. Bastaron ${comparaciones} comparaciones: el árbol tiene altura ${alt(s, s.raiz)}.`,
          `${valor} isn't there. ${comparaciones} comparisons were enough: the tree has height ${alt(s, s.raiz)}.`), "error");
        s.ptrs = {};
        return;
      }
    }
    ver(s, null, { vars: vars(), hueco: { raiz: true, malo: true }, salida: "false", error: true });
    paso(C, 13, tr(`El árbol está vacío: ${valor} no está.`, `The tree is empty: ${valor} isn't there.`), "error");
    s.ptrs = {};
  }

  // ------------------------------------------------------------------
  // recorridoInorden(): recursivo, con la pila de llamadas a la vista
  // ------------------------------------------------------------------

  // Igual que en el ABB: cada llamada hace tres tareas (su izquierdo, anotarse,
  // su derecho). En el dibujo, la casilla izq, el valor y la casilla der de cada
  // nodo muestran cuál está en curso y cuáles ya terminó. Se ven la línea que
  // llama a cada hijo, el caso nullptr y el regreso.
  const LINEAS_INORDEN = { izq: 5, nodo: 6, der: 7 };
  const ORDEN_INORDEN = ["izq", "nodo", "der"];
  const ladoTexto = (l) => (l === "izq" ? tr("izquierdo", "left") : tr("derecho", "right"));

  function animarInorden(s, paso) {
    const C = "inorden";
    const fn = nombreF("inorden");
    const publica = `${nombreF("recorridoInorden")}()`;
    const sal = ident("salida");
    s.salida = [];
    s.ptrs = {};
    const pila = [publica];
    const enPila = [];
    const visitados = [];
    const tareas = {}; // id → { izq, nodo, der }: "pendiente", "curso" o "hecha"
    let recien = null; // la tarea que acaba de terminar (late en el paso que sigue)
    let vuelta = ""; // al volver de un hijo, el paso que sigue lo cuenta primero
    const textoSalida = () => (s.salida.length ? `{ ${s.salida.map((x) => x.v).join(", ")} }` : "{ }");
    // En el cuadro "devuelve" y en el último mensaje, una salida larga va resumida:
    // así caben (la fila salida, debajo del árbol, tiene todos los valores).
    const salidaCorta = () => {
      const vs = s.salida.map((x) => x.v);
      return vs.length > 8 ? `{ ${vs.slice(0, 3).join(", ")}, …, ${vs.slice(-2).join(", ")} }` : textoSalida();
    };
    const mostrar = (o) => {
      ver(s, null, Object.assign({
        pila: pila.slice(), enPila: enPila.slice(), visitados: visitados.slice(), vars: { cantidad: cantidad(s), altura: alt(s, s.raiz) },
        tareas: JSON.parse(JSON.stringify(tareas)), recien, nivel: pila.length - 1,
      }, o));
      recien = null;
    };
    const conVuelta = (texto) => {
      const r = vuelta + texto;
      vuelta = "";
      return r;
    };
    const llamada = (l) => `${fn}(${ident("nodo")}->${ident(l)})`;

    function visitar(id, padre, l) {
      pila.push(`${fn}(${id == null ? "nullptr" : val(s, id)})`);
      if (id == null) {
        if (padre == null) {
          mostrar({ hueco: { raiz: true }, salida: textoSalida() });
          paso(C, 3, tr(`${fn}(nullptr): el árbol está vacío, no hay nada que recorrer. Listo: ${sal} = { }.`,
            `${fn}(nullptr): the tree is empty, there's nothing to traverse. Done: ${sal} = { }.`), "exito");
          pila.pop();
          return;
        }
        mostrar({ activo: padre, hueco: { padre, lado: l }, flecha: `${padre}:${l}`, lineaLlamada: LINEAS_INORDEN[l] });
        paso(C, 3, tr(`El ${val(s, padre)} llama a ${llamada(l)}, que es nullptr: no tiene hijo ${ladoTexto(l)}. return: vuelve enseguida.`,
          `${val(s, padre)} calls ${llamada(l)}, which is nullptr: it has no ${ladoTexto(l)} child. return: it comes back right away.`));
        pila.pop();
        return;
      }
      const v = val(s, id);
      enPila.push(id);
      tareas[id] = { izq: "pendiente", nodo: "pendiente", der: "pendiente" };
      if (padre == null) {
        mostrar({ activo: id, flecha: "raiz" });
        paso(C, 2, tr(`${fn}(${v}) empieza por la raíz. Sus tres tareas, en este orden: recorrer su izquierdo, anotar el ${v} y recorrer su derecho.`,
          `${fn}(${v}) starts at the root. Its three tasks, in this order: traverse its left subtree, write down ${v} and traverse its right subtree.`));
      }
      for (const parte of ORDEN_INORDEN) {
        tareas[id][parte] = "curso";
        if (parte === "nodo") {
          s.salida.push({ id: `s${s.salida.length}`, v, de: id });
          visitados.push(id);
          tareas[id].nodo = "hecha";
          recien = { id, parte };
          mostrar({ activo: id, anotado: id });
          paso(C, LINEAS_INORDEN.nodo, conVuelta(tr(`${sal}.push_back(${v}): se anota el ${v}. ${sal} = ${textoSalida()}.`,
            `${sal}.push_back(${v}): ${v} is written down. ${sal} = ${textoSalida()}.`)));
          continue;
        }
        const hijo = s.nodos[id][parte];
        if (hijo != null) {
          mostrar({ activo: id, flecha: `${id}:${parte}`, siguiente: hijo });
          paso(C, LINEAS_INORDEN[parte], conVuelta(tr(`El ${v} llama a ${llamada(parte)} y se queda esperando en la línea ${LINEAS_INORDEN[parte]}. Bajamos al ${val(s, hijo)}.`,
            `${v} calls ${llamada(parte)} and waits on line ${LINEAS_INORDEN[parte]}. We go down to ${val(s, hijo)}.`)));
        } else {
          vuelta = "";
        }
        visitar(hijo, id, parte);
        tareas[id][parte] = "hecha";
        recien = { id, parte };
        if (hijo != null) {
          vuelta = tr(`De vuelta en el ${v}: su subárbol ${ladoTexto(parte)} ya está. `, `Back in ${v}: its ${ladoTexto(parte)} subtree is done. `);
        }
      }
      // Las tres tareas hechas: la llamada termina y vuelve a la de su padre.
      if (padre == null) {
        // Ya volvió: en la pila queda solo la función pública, que devuelve la salida.
        vuelta = "";
        mostrar({ activo: id, salida: salidaCorta(), pila: [publica], enPila: [] });
        paso(C, 8, tr(`${fn}(${v}) termina y ${publica} devuelve ${salidaCorta()}. ¡Ordenado! Las rotaciones movieron nodos hacia arriba y hacia abajo, pero nunca a los lados.`,
          `${fn}(${v}) ends and ${publica} returns ${salidaCorta()}. Sorted! The rotations moved nodes up and down, but never sideways.`), "exito");
      } else {
        const espera = LINEAS_INORDEN[l];
        mostrar({ activo: id, flecha: `${padre}:${l}`, vuelve: padre });
        paso(C, 8, conVuelta(tr(`${fn}(${v}) terminó sus tres tareas: vuelve al ${val(s, padre)}, que esperaba en la línea ${espera}.`,
          `${fn}(${v}) has finished its three tasks: it returns to ${val(s, padre)}, which was waiting on line ${espera}.`)));
      }
      enPila.pop();
      pila.pop();
    }

    visitar(s.raiz, null, null);
  }

  // ------------------------------------------------------------------
  // Dibujo
  // ------------------------------------------------------------------

  // Posición de cada nodo: x según su lugar en inorden, y según su profundidad.
  // Es una función pura del estado. En una rotación, mientras quien llamó todavía
  // apunta al nodo que bajó (s.sube), el dibujo ya muestra al que subió en su lugar.
  function posiciones(s) {
    const pendiente = {};
    for (const [id, n] of Object.entries(s.nodos)) if (n.colgar) pendiente[`${n.colgar.padre}:${n.colgar.lado}`] = id;
    const sube = s.sube;
    const cambiar = (h, desde) => (sube && h === sube.viejo && desde !== sube.nuevo ? sube.nuevo : h);
    const hijo = (id, l) => {
      let h = s.nodos[id][l];
      if (!existe(s, h)) h = pendiente[`${id}:${l}`] || null;
      return cambiar(h, id);
    };
    let raiz = existe(s, s.raiz) ? s.raiz : pendiente["null:null"] || null;
    raiz = cambiar(raiz, null);
    const orden = [];
    const prof = {};
    const vistos = new Set();
    const visitar = (id, d) => {
      if (id == null || !s.nodos[id] || vistos.has(id)) return;
      vistos.add(id);
      visitar(hijo(id, "izq"), d + 1);
      prof[id] = d;
      orden.push(id);
      visitar(hijo(id, "der"), d + 1);
    };
    visitar(raiz, 0);
    const pos = {};
    orden.forEach((id, k) => { pos[id] = { x: X_ARBOL + k * PASO_X, y: Y_ARBOL + prof[id] * NIVEL }; });
    if (s.congelado) {
      for (const id of Object.keys(s.nodos)) if (s.congelado[id]) pos[id] = Object.assign({}, s.congelado[id]);
    }
    const ys = Object.values(pos).map((p) => p.y);
    const niveles = ys.length ? Math.round((Math.max(...ys) - Y_ARBOL) / NIVEL) + 1 : 1;
    return { pos, niveles, n: Math.max(orden.length, Object.keys(pos).length) };
  }

  let lienzos = 0;

  function crearLienzo(escenario) {
    const n = ++lienzos;
    const svg = document.createElementNS(SVG, "svg");
    svg.innerHTML =
      "<defs>" +
      `<marker id="punta-avl-${n}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z"/></marker>` +
      `<marker id="punta-avl-activa-${n}" class="activa" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z"/></marker>` +
      `<marker id="punta-avl-pendiente-${n}" class="pendiente" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z"/></marker>` +
      "</defs>";
    const raiz = el("div", { class: "abb-raiz" }, el("span", { class: "abb-raiz-nombre", text: ident("raiz") }), el("span", { class: "ptr" }));
    const hueco = el("div", { class: "abb-hueco", text: "∅" });
    const tituloSalida = el("span", { class: "abb-titulo-salida", text: ident("salida") });
    const lienzo = el("div", { class: "lienzo-abb lienzo-avl", "data-n": n }, svg, raiz, hueco, tituloSalida);
    escenario.append(el("div", { class: "info-abb", "data-alto-estable": true }), el("div", { class: "desliza-abb" }, el("div", { class: "marco-abb" }, lienzo)));
    return lienzo;
  }

  if (typeof window !== "undefined") {
    window.addEventListener("resize", () => {
      for (const lienzo of document.querySelectorAll(".lienzo-avl")) {
        escalar(lienzo);
        trazarFlechas(lienzo);
      }
    });
  }

  // En escenarios angostos el dibujo se reduce para que entre a lo ancho.
  function escalar(lienzo) {
    const escenario = lienzo.closest(".escenario");
    if (!escenario || !escenario.clientWidth) return; // paso oculto: se mide al mostrarlo
    const ancho = Number(lienzo.dataset.ancho);
    const alto = Number(lienzo.dataset.alto);
    const k = Math.max(0.5, Math.min(1, (escenario.clientWidth - 32) / ancho));
    lienzo.style.transform = k < 1 ? `scale(${k})` : "";
    const marco = lienzo.parentElement;
    // Si el dibujo se achica (otra operación, sin la fila salida o sin el hueco
    // nullptr), el marco lo sigue de golpe: con la transición mediría de más
    // por un momento, más que el alto que el motor reservó, y la página se
    // pasaría de la pantalla. Lo que se desvanece debajo sigue a la vista
    // hasta el borde del escenario. Al crecer, la transición no molesta.
    const previo = parseFloat(marco.style.height) || 0;
    marco.style.transitionProperty = alto * k < previo - 0.5 ? "width" : "";
    marco.style.width = `${ancho * k}px`;
    marco.style.height = `${alto * k}px`;
    // Solo si no cabe a lo ancho el dibujo se desliza (y recorta lo que sale por abajo).
    marco.parentElement.classList.toggle("ancho", ancho * k > marco.parentElement.clientWidth + 1);
  }

  // Si el dibujo no cabe a lo ancho ni reducido (un árbol grande en un celular),
  // el escenario se desliza hasta lo que está pasando: el nodo resaltado, el
  // hueco nullptr o, si no hay, el nodo al que apunta algún puntero. Solo se
  // desliza el dibujo: la pila de llamadas y las variables quedan a la vista.
  function enfocar(lienzo, s, vis, pos, hueco) {
    const desliza = lienzo.closest(".desliza-abb");
    if (!desliza || !desliza.clientWidth) return;
    const marco = lienzo.parentElement;
    const k = parseFloat(marco.style.width) / Number(lienzo.dataset.ancho) || 1;
    if (Number(lienzo.dataset.ancho) * k <= desliza.clientWidth + 1) return;
    const id = [vis.activo, vis.encontrado, vis.condenado, vis.nuevo, vis.anotado, vis.siguiente, ...Object.values(s.ptrs || {})]
      .find((x) => x != null && pos[x]);
    let x;
    if (id != null) x = pos[id].x + ANCHO / 2;
    else if (vis.hueco) x = parseFloat(hueco.style.left) + 16;
    else return;
    const centro = x * k;
    const ir = () => {
      if (!lienzo.isConnected) return;
      const suave = !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
      desliza.scrollTo({ left: Math.max(0, centro - desliza.clientWidth / 2), behavior: suave ? "smooth" : "auto" });
    };
    ir();
    // El marco cambia de ancho con una transición: se vuelve a centrar cuando termina.
    clearTimeout(lienzo._enfoque);
    lienzo._enfoque = setTimeout(ir, 480);
  }

  function retirar(pieza) {
    pieza.removeAttribute("data-id");
    pieza.removeAttribute("data-nombre");
    pieza.classList.add("saliendo");
    setTimeout(() => pieza.remove(), 450);
  }

  // Flechas: de la casilla izq / der del padre (o de raiz) a la parte de arriba del hijo.
  function flechasDeseadas(s) {
    const deseadas = new Map();
    if (existe(s, s.raiz)) deseadas.set("raiz", s.raiz);
    for (const [id, n] of Object.entries(s.nodos)) {
      for (const l of ["izq", "der"]) if (existe(s, n[l])) deseadas.set(`${id}:${l}`, n[l]);
    }
    return deseadas;
  }

  function actualizarFlechas(lienzo, s, vis) {
    const n = lienzo.dataset.n;
    const svg = lienzo.querySelector("svg");
    const deseadas = flechasDeseadas(s);
    for (const path of svg.querySelectorAll("path.flecha")) if (deseadas.get(path.dataset.de) !== path.dataset.a) path.remove();
    for (const [de, a] of deseadas) {
      let path = svg.querySelector(`path.flecha[data-de="${de}"]`);
      if (!path) {
        path = document.createElementNS(SVG, "path");
        path.setAttribute("data-de", de);
        path.setAttribute("data-a", a);
        path.setAttribute("pathLength", "1");
        path.setAttribute("class", "flecha traza");
        svg.append(path);
      }
      // Quien todavía apunta al nodo que bajó en una rotación (lo arregla al volver).
      const pendiente = !!(s.sube && a === s.sube.viejo && de.split(":")[0] !== s.sube.nuevo);
      const activa = vis.flecha === de && !pendiente;
      path.classList.toggle("activa", activa);
      path.classList.toggle("pendiente", pendiente);
      path.classList.toggle("tenue", (vis.descartados || []).includes(a));
      path.setAttribute("marker-end", `url(#punta-avl${activa ? "-activa" : pendiente ? "-pendiente" : ""}-${n})`);
    }
  }

  function trazarFlechas(lienzo) {
    for (const path of lienzo.querySelectorAll("svg path.flecha")) {
      const { de, a } = path.dataset;
      const destino = lienzo.querySelector(`.anodo[data-id="${a}"]`);
      if (!destino) continue;
      const x2 = destino.offsetLeft + destino.offsetWidth / 2;
      const y2 = destino.offsetTop - 2;
      if (de === "raiz") {
        const origen = lienzo.querySelector(".abb-raiz .ptr");
        const caja = origen.parentElement;
        const x1 = caja.offsetLeft + origen.offsetLeft + origen.offsetWidth / 2;
        const y1 = caja.offsetTop + origen.offsetTop + origen.offsetHeight / 2;
        path.setAttribute("d", `M ${x1} ${y1} C ${x1 + 40} ${y1 - 30}, ${x2} ${y2 - 40}, ${x2} ${y2}`);
        continue;
      }
      const [id, l] = de.split(":");
      const caja = lienzo.querySelector(`.anodo[data-id="${id}"]`);
      if (!caja) continue;
      const celda = caja.querySelector(`.ptr.${l}`);
      const x1 = caja.offsetLeft + celda.offsetLeft + celda.offsetWidth / 2;
      const y1 = caja.offsetTop + celda.offsetTop + celda.offsetHeight / 2;
      if (y2 < y1) {
        // Apunta hacia arriba (en medio de una rotación): una curva por el costado.
        const dx = x2 >= x1 ? 46 : -46;
        path.setAttribute("d", `M ${x1} ${y1} C ${x1 + dx} ${y1 + 30}, ${x2 + dx} ${y2 - 40}, ${x2} ${y2}`);
      } else {
        path.setAttribute("d", `M ${x1} ${y1} L ${x2} ${y2}`);
      }
    }
  }

  // Un valor que viaja de un lugar a otro del dibujo (la copia del sucesor).
  function viajar(lienzo, texto, desde, hasta) {
    const ficha = el("div", { class: "abb-ficha copia", text: texto });
    ficha.style.left = `${desde.x}px`;
    ficha.style.top = `${desde.y}px`;
    lienzo.append(ficha);
    void ficha.offsetWidth;
    ficha.style.left = `${hasta.x}px`;
    ficha.style.top = `${hasta.y}px`;
    setTimeout(() => ficha.remove(), 650);
  }

  // Corchete con la altura de un subárbol, al costado de sus nodos.
  function dibujarReglas(lienzo, s, vis, pos) {
    const deseadas = (vis.reglas || []).filter((r) => r.de != null && pos[r.de]);
    const claves = new Set(deseadas.map((r) => r.lado));
    for (const pieza of lienzo.querySelectorAll(".avl-regla[data-lado]")) if (!claves.has(pieza.dataset.lado)) retirar(pieza);
    let derecha = 0;
    let fondo = 0;
    for (const r of deseadas) {
      const ps = subarbol(s, r.de).map((id) => pos[id]).filter(Boolean);
      const x = r.lado === "izq" ? Math.min(...ps.map((p) => p.x)) - 16 : Math.max(...ps.map((p) => p.x)) + ANCHO + 14;
      const y = Math.min(...ps.map((p) => p.y));
      const h = Math.max(...ps.map((p) => p.y)) + ALTO - y;
      let pieza = lienzo.querySelector(`.avl-regla[data-lado="${r.lado}"]`);
      if (!pieza) {
        pieza = el("div", { class: `avl-regla ${r.lado}`, "data-lado": r.lado }, el("span", { class: "avl-regla-texto" }));
        pieza.style.left = `${x}px`;
        pieza.style.top = `${y}px`;
        pieza.style.height = `${h}px`;
        lienzo.append(pieza);
      }
      pieza.querySelector(".avl-regla-texto").textContent = `h = ${r.h}`;
      pieza.style.left = `${x}px`;
      pieza.style.top = `${y}px`;
      pieza.style.height = `${h}px`;
      derecha = Math.max(derecha, x + 40);
      fondo = Math.max(fondo, y + h);
    }
    return { derecha, fondo };
  }

  function dibujar(escenario, s) {
    const lienzo = escenario.querySelector(".lienzo-avl") || crearLienzo(escenario);
    const vis = s.vis || {};
    const { pos, niveles, n } = posiciones(s);

    // Arriba del dibujo: llamadas en curso, variables y valor devuelto.
    const malo = vis.salida === "false" || vis.malo;
    escenario.querySelector(".info-abb").replaceChildren(
      vis.pila && vis.pila.length > 1
        ? el("div", { class: "pila-llamadas", "aria-label": tr("Llamadas en curso", "Calls in progress") },
          vis.pila.flatMap((texto, k) => [k ? "›" : "", el("span", { class: "llamada", text: texto })]))
        : "",
      DS.variables(traducirVars(vis.vars || { cantidad: cantidad(s), altura: alt(s, s.raiz) }), (vis.cambio || []).map(ident)),
      vis.caso ? el("span", { class: "abb-caso", text: tr(`caso ${vis.caso}`, `${nombreCaso(vis.caso)} case`) }) : "",
      vis.salida != null
        ? el("div", { class: "salida-valor" }, tr("devuelve", "returns"), el("div", { class: `celda ${malo ? "error" : "encontrada"}`, text: vis.salida }))
        : "");

    // La variable raiz, a la izquierda.
    const raiz = lienzo.querySelector(".abb-raiz");
    raiz.style.left = `${MARGEN}px`;
    raiz.style.top = `${Y_ARBOL}px`;
    const ptrRaiz = raiz.querySelector(".ptr");
    ptrRaiz.classList.toggle("nulo", s.raiz == null);
    ptrRaiz.classList.toggle("colgante", s.raiz != null && !existe(s, s.raiz));
    raiz.classList.toggle("activa", vis.flecha === "raiz");

    // Nodos: se deslizan a su lugar; los nuevos aparecen con un pop y los borrados se desvanecen.
    const vivos = new Set(Object.keys(s.nodos));
    for (const caja of lienzo.querySelectorAll(".anodo[data-id]")) if (!vivos.has(caja.dataset.id)) retirar(caja);
    const enPila = new Set(vis.enPila || []);
    const t2 = new Set(vis.t2 || []);
    const sub = vis.sub ? new Set(vis.sub.ids) : new Set();
    const fbVisibles = s.fbVisibles ? new Set(s.fbVisibles) : null;
    // En el recorrido, cada nodo anotado lleva su turno en la salida (1, 2, 3…).
    const turno = {};
    (s.salida || []).forEach((x, k) => { turno[x.de] = k + 1; });
    for (const [id, nodo] of Object.entries(s.nodos)) {
      const p = pos[id];
      if (!p) continue;
      let caja = lienzo.querySelector(`.anodo[data-id="${id}"]`);
      let clase = "anodo avl";
      if (!caja) {
        caja = el("div", { class: "anodo avl", "data-id": id },
          el("span", { class: "valor" }), el("span", { class: "alt", title: tr("altura guardada en el nodo", "height stored in the node") }),
          el("span", { class: "ptr izq" }), el("span", { class: "ptr der" }),
          el("span", { class: "avl-fb" }));
        caja.style.left = `${p.x}px`;
        caja.style.top = `${p.y}px`;
        lienzo.append(caja);
        if (vis.nuevo === id) clase += " nuevo";
      } else if (caja.classList.contains("nuevo") && vis.nuevo === id) {
        clase += " nuevo";
      }
      caja.style.left = `${p.x}px`;
      caja.style.top = `${p.y}px`;
      const valor = caja.querySelector(".valor");
      if (valor.textContent !== String(nodo.v)) {
        if (valor.textContent && vis.copia && vis.copia.a === id && pos[vis.copia.de]) {
          const de = pos[vis.copia.de];
          viajar(lienzo, nodo.v, { x: de.x + 6, y: de.y + 2 }, { x: p.x + 6, y: p.y + 2 });
        }
        valor.textContent = nodo.v;
      }
      // La altura guardada: late cuando cambia.
      const altura = caja.querySelector(".alt");
      if (altura.textContent !== String(nodo.h)) {
        if (altura.textContent) {
          altura.classList.remove("cambia");
          void altura.offsetWidth;
          altura.classList.add("cambia");
        }
        altura.textContent = nodo.h;
      }
      altura.classList.toggle("leida", vis.leida === id || (vis.cambioH || []).includes(id));
      // El factor de balance (se calcula, no se guarda).
      const b = balanceDe(s, id);
      const fb = caja.querySelector(".avl-fb");
      const texto = signo(b);
      if (fb.textContent !== texto && fb.textContent && fbVisibles == null) {
        fb.classList.remove("cambia");
        void fb.offsetWidth;
        fb.classList.add("cambia");
      }
      fb.textContent = texto;
      fb.title = `${tr("factor de balance", "balance factor")}: ${formula()}`;
      fb.className = `avl-fb fb-${Math.min(2, Math.abs(b))}${fb.classList.contains("cambia") ? " cambia" : ""}`;
      const visible = (fbVisibles == null || fbVisibles.has(id)) && !(s.fbOcultos || []).includes(id);
      fb.classList.toggle("oculto", !visible);
      fb.classList.toggle("resaltado", vis.fbNuevo === id);
      for (const l of ["izq", "der"]) {
        const celda = caja.querySelector(`.ptr.${l}`);
        celda.classList.toggle("nulo", nodo[l] == null);
        celda.classList.toggle("colgante", nodo[l] != null && !existe(s, nodo[l]));
        celda.classList.toggle("resaltado", vis.flecha === `${id}:${l}` || vis.apuntado === `${id}:${l}`);
      }
      // Las tres tareas de su llamada en el recorrido: casilla izq, valor y casilla der.
      const tareas = (vis.tareas || {})[id];
      for (const [parte, celda] of [["izq", caja.querySelector(".ptr.izq")], ["nodo", valor], ["der", caja.querySelector(".ptr.der")]]) {
        const estado = tareas ? tareas[parte] : "";
        celda.classList.toggle("tarea-hecha", estado === "hecha");
        celda.classList.toggle("tarea-en-curso", estado === "curso");
        celda.classList.remove("tarea-recien");
        if (vis.recien && vis.recien.id === id && vis.recien.parte === parte) {
          void celda.offsetWidth; // reinicia la animación
          celda.classList.add("tarea-recien");
        }
      }
      let marcaTurno = caja.querySelector(".abb-turno");
      if (turno[id] && !marcaTurno) {
        marcaTurno = el("span", { class: "abb-turno" });
        caja.append(marcaTurno);
      }
      if (marcaTurno) {
        if (turno[id]) marcaTurno.textContent = turno[id];
        marcaTurno.classList.toggle("visible", !!turno[id]);
      }
      if (nodo.colgar) clase += " suelto";
      if (visible && Math.abs(b) > 1) clase += " desbalanceado";
      if (vis.activo === id) clase += " activo";
      if (vis.siguiente === id || vis.vuelve === id) clase += " camino";
      if (vis.encontrado === id) clase += " encontrado";
      if (vis.condenado === id) clase += " condenado";
      if ((vis.camino || []).includes(id)) clase += " camino";
      if ((vis.descartados || []).includes(id)) clase += " descartado";
      if ((vis.visitados || []).includes(id)) clase += " visitado";
      if (vis.anotado === id) clase += " anotado";
      if (enPila.has(id)) clase += " en-pila";
      if (t2.has(id)) clase += " t2";
      if (sub.has(id)) clase += ` lado-${vis.sub.lado}`;
      if (vis.copia && vis.copia.a === id) clase += " copiado";
      caja.className = clase;
    }

    // El hueco nullptr donde termina una búsqueda o un recorrido.
    const hueco = lienzo.querySelector(".abb-hueco");
    let fondo = Y_ARBOL + (niveles - 1) * NIVEL + ALTO;
    if (vis.hueco) {
      const h = vis.hueco.raiz || !pos[vis.hueco.padre]
        ? { x: X_ARBOL + 12, y: Y_ARBOL + 8 }
        : { x: pos[vis.hueco.padre].x + (vis.hueco.lado === "izq" ? -PASO_X * 0.5 : PASO_X * 0.5) + 14, y: pos[vis.hueco.padre].y + ALTO + 12 };
      hueco.style.left = `${h.x}px`;
      hueco.style.top = `${h.y}px`;
      fondo = Math.max(fondo, h.y + 24);
    }
    hueco.classList.toggle("visible", !!vis.hueco);
    hueco.classList.toggle("malo", !!(vis.hueco && vis.hueco.malo));

    // Punteros locales: marcas arriba del nodo al que apuntan (o del hueco, si son nullptr).
    const marcas = {};
    for (const [k, destino] of Object.entries(s.ptrs || {})) {
      if (destino === undefined) continue;
      if (destino == null) {
        if (vis.hueco) (marcas.hueco = marcas.hueco || []).push(k);
        continue;
      }
      if (pos[destino]) (marcas[destino] = marcas[destino] || []).push(k);
    }
    const presentes = new Set();
    for (const [donde, nombres] of Object.entries(marcas)) {
      // Sobre un nodo, la marca termina en su centro (el ↓ queda justo a la
      // izquierda): así no tapa la punta de la flecha que entra al nodo.
      const x = donde === "hueco" ? parseFloat(hueco.style.left) + 17 : pos[donde].x + ANCHO / 2 - 1;
      const y = donde === "hueco" ? parseFloat(hueco.style.top) - 17 : pos[donde].y - 18;
      for (const k of nombres) {
        presentes.add(k);
        let marca = lienzo.querySelector(`.abb-puntero[data-nombre="${k}"]`);
        if (!marca) {
          marca = el("span", { class: "abb-puntero", "data-nombre": k });
          marca.style.left = `${x}px`;
          marca.style.top = `${y}px`;
          lienzo.append(marca);
        }
        marca.textContent = `${nombres.map(ident).join(", ")} ↓`;
        marca.style.left = `${x}px`;
        marca.style.top = `${y}px`;
        // Si comparten lugar, solo se ve la primera (que ya lleva todos los nombres).
        marca.classList.toggle("oculta", k !== nombres[0]);
        // Si no cabe a la izquierda (nodo pegado al borde), va centrada.
        const alCentro = donde !== "hueco" && x - marca.offsetWidth >= 2;
        marca.classList.toggle("al-centro", alCentro);
        marca.style.left = `${alCentro ? x : x + 1}px`;
        marca.classList.toggle("mala", donde === "hueco" && !!(vis.hueco && vis.hueco.malo));
      }
    }
    for (const marca of lienzo.querySelectorAll(".abb-puntero[data-nombre]")) if (!presentes.has(marca.dataset.nombre)) retirar(marca);

    // Corchetes con la altura de cada subárbol.
    const reglas = dibujarReglas(lienzo, s, vis, pos);

    // El vector salida del recorrido, debajo del árbol.
    const titulo = lienzo.querySelector(".abb-titulo-salida");
    const ySalida = Math.max(fondo, reglas.fondo) + 10;
    const conSalida = Array.isArray(s.salida);
    titulo.classList.toggle("visible", conSalida);
    titulo.style.left = `${MARGEN}px`;
    titulo.style.top = `${ySalida + 9}px`;
    const fichas = new Set((s.salida || []).map((x) => x.id));
    for (const celda of lienzo.querySelectorAll(".abb-salida[data-id]")) if (!fichas.has(celda.dataset.id)) retirar(celda);
    (s.salida || []).forEach((x, k) => {
      let celda = lienzo.querySelector(`.abb-salida[data-id="${x.id}"]`);
      const destino = { x: X_ARBOL + k * PASO_SALIDA, y: ySalida };
      if (!celda) {
        celda = el("div", { class: "abb-salida", "data-id": x.id, text: x.v });
        const origen = pos[x.de] || destino;
        celda.style.left = `${origen.x + 12}px`;
        celda.style.top = `${origen.y + 4}px`;
        lienzo.append(celda);
        void celda.offsetWidth;
      }
      celda.style.left = `${destino.x}px`;
      celda.style.top = `${destino.y}px`;
      celda.classList.toggle("reciente", vis.anotado === x.de && k === s.salida.length - 1);
    });

    // Tamaño del dibujo y sacudida si hubo un error.
    const derecha = Math.max(X_ARBOL + Math.max(1, n) * PASO_X + 30, reglas.derecha, ...Object.values(pos).map((p) => p.x + ANCHO + 24),
      conSalida ? X_ARBOL + (s.salida.length + 1) * PASO_SALIDA : 0);
    const ancho = Math.max(300, derecha + MARGEN);
    const alto = conSalida ? ySalida + 38 : Math.max(fondo, reglas.fondo) + 10;
    lienzo.style.width = `${ancho}px`;
    lienzo.style.height = `${alto}px`;
    lienzo.dataset.ancho = ancho;
    lienzo.dataset.alto = alto;
    escalar(lienzo);
    enfocar(lienzo, s, vis, pos, hueco);
    lienzo.classList.remove("sacudir");
    if (vis.error) {
      void lienzo.offsetWidth; // reinicia la animación
      lienzo.classList.add("sacudir");
    }

    // Las flechas siguen a los nodos mientras se deslizan.
    actualizarFlechas(lienzo, s, vis);
    const hasta = performance.now() + 520;
    cancelAnimationFrame(lienzo._cuadro);
    const cuadro = () => {
      trazarFlechas(lienzo);
      if (performance.now() < hasta && lienzo.isConnected) lienzo._cuadro = requestAnimationFrame(cuadro);
    };
    cuadro();
  }

  // ------------------------------------------------------------------
  // Visualizadores de la lección
  // ------------------------------------------------------------------

  const VALOR = { id: "valor", etiqueta: tr("Valor", "Value"), min: 0, max: 99, valor: 50 };
  const NODO = tr("nodo", "node");

  const conValor = (f) => `${nombreF(f)}(${ident("valor")})`;
  const OPS = {
    factorBalance: {
      etiqueta: `${nombreF("factorBalance")}(${NODO})`,
      llamada: ({ valor }) => `${nombreF("factorBalance")}(${NODO} ${valor})`,
      usa: ["valor"],
      ejecutar(s, { valor }, paso) { animarFactorBalance(s, valor, paso); },
    },
    rotarDerecha: {
      etiqueta: `${nombreF("rotarDerecha")}(y)`,
      llamada: ({ valor }) => `${nombreF("rotarDerecha")}(${NODO} ${valor})`,
      usa: ["valor"],
      ejecutar(s, { valor }, paso) {
        const id = buscarDirecto(s, valor);
        if (id == null) {
          ver(s, null, { error: true });
          paso("rotarDerecha", 1, NO_HAY(valor), "error");
          return;
        }
        animarRotacion(s, id, "derecha", paso, nuevoCtx(""), true);
      },
    },
    rotarIzquierda: {
      etiqueta: `${nombreF("rotarIzquierda")}(x)`,
      llamada: ({ valor }) => `${nombreF("rotarIzquierda")}(${NODO} ${valor})`,
      usa: ["valor"],
      ejecutar(s, { valor }, paso) {
        const id = buscarDirecto(s, valor);
        if (id == null) {
          ver(s, null, { error: true });
          paso("rotarIzquierda", 1, NO_HAY(valor), "error");
          return;
        }
        animarRotacion(s, id, "izquierda", paso, nuevoCtx(""), true);
      },
    },
    rebalancear: {
      etiqueta: `${nombreF("rebalancear")}(${NODO})`,
      llamada: ({ valor }) => `${nombreF("rebalancear")}(${NODO} ${valor})`,
      usa: ["valor"],
      ejecutar(s, { valor }, paso) {
        const id = buscarDirecto(s, valor);
        if (id == null) {
          ver(s, null, { error: true });
          paso("rebalancear", 1, NO_HAY(valor), "error");
          return;
        }
        animarRebalancear(s, id, paso, nuevoCtx(""), true);
      },
    },
    insertar: { etiqueta: conValor("insertar"), usa: ["valor"], ejecutar(s, { valor }, paso) { s.salida = null; animarInsertar(s, valor, paso); } },
    eliminar: { etiqueta: conValor("eliminar"), usa: ["valor"], ejecutar(s, { valor }, paso) { s.salida = null; animarEliminar(s, valor, paso); } },
    buscar: { etiqueta: conValor("buscar"), usa: ["valor"], ejecutar(s, { valor }, paso) { s.salida = null; animarBuscar(s, valor, paso); } },
    recorrer: { etiqueta: `${nombreF("recorridoInorden")}()`, usa: [], codigo: "inorden", ejecutar(s, args, paso) { animarInorden(s, paso); } },
  };

  // Fragmentos que muestra cada operación (la primera es la que se ve al empezar).
  const FRAGMENTOS = {
    factorBalance: ["factorBalance", "altura"],
    rotarDerecha: ["rotarDerecha"],
    rotarIzquierda: ["rotarIzquierda"],
    rebalancear: ["rebalancear", "rotarDerecha", "rotarIzquierda"],
    insertar: ["insertar", "insertarEn", "rebalancear", "rotarDerecha", "rotarIzquierda"],
    eliminar: ["eliminar", "eliminarDe", "rebalancear", "rotarDerecha", "rotarIzquierda"],
    buscar: ["buscar"],
    recorrer: ["inorden"],
  };

  // Los visualizadores de la página, para cambiarles la convención a todos juntos.
  const visualizadores = [];

  function visualizador(contenedor, opciones) {
    const claves = new Set();
    for (const op of opciones.ops) FRAGMENTOS[op].forEach((k) => claves.add(k));
    for (const op of opciones.secundarias || []) claves.add(op.codigo);
    const alternos = [...claves].filter((k) => CODIGO_IZQ_DER[k]);
    const v = DS.tema({
      contenedor,
      incremental: true,
      dibujar,
      codigo: Object.fromEntries([...claves].map((k) => [k, CODIGO[k]])),
      variantes: alternos.length
        ? { "izq-der": { archivo: tr("arbol_avl_izq_menos_der.cpp", "en/avl_tree_left_minus_right.cpp"), codigo: Object.fromEntries(alternos.map((k) => [k, CODIGO_IZQ_DER[k]])) } }
        : {},
      variante: alternos.length && izqMenosDer() ? "izq-der" : null,
      tituloCodigo: (clave) => `${tr("ArbolAVL", "AVLTree")}::${nombreF(clave)}()`,
      codigoInicial: opciones.codigoInicial,
      mensajeInicial: opciones.mensajeInicial,
      estadoInicial: opciones.estadoInicial,
      entradas: opciones.entradas,
      operaciones: opciones.ops.map((id) => Object.assign({ id, codigo: id }, OPS[id]))
        .concat(opciones.secundarias || []),
    });
    if (v) visualizadores.push(v);
  }

  // Paso 1: altura guardada y factor de balance.
  visualizador("vis-balance", {
    ops: ["factorBalance"],
    entradas: [Object.assign({}, VALOR, { valor: 30 })],
    estadoInicial: () => Object.assign(estadoABB([50, 30, 70, 20, 40, 10]), { fbVisibles: [] }),
    mensajeInicial: tr("Un ABB común: cada nodo guarda su altura (h). Calcula el balance del 30 y después del 50. ¿Cuál rompe la regla?",
      "An ordinary BST: each node stores its height (h). Compute the balance of 30 and then of 50. Which one breaks the rule?"),
  });

  // Paso 2: rotaciones simples.
  visualizador("vis-rotar", {
    ops: ["rotarDerecha", "rotarIzquierda"],
    entradas: [Object.assign({}, VALOR, { valor: 50 })],
    estadoInicial: () => estadoAVL([50, 30, 70, 20, 40]),
    mensajeInicial: tr("Rota a la derecha el 50: sube el 30 y el 40 cambia de padre. Después rota a la izquierda el 30 para deshacerlo.",
      "Rotate 50 right: 30 moves up and 40 changes parent. Then rotate 30 left to undo it."),
  });

  // Paso 3: rebalancear, los cuatro casos.
  const CASOS = {
    ii: { texto: nombreCaso("izquierda-izquierda"), valores: [50, 30, 60, 20, 40, 10], ultimo: 10 },
    id: { texto: nombreCaso("izquierda-derecha"), valores: [50, 30, 60, 20, 40, 45], ultimo: 45 },
    dd: { texto: nombreCaso("derecha-derecha"), valores: [50, 40, 70, 60, 80, 90], ultimo: 90 },
    di: { texto: nombreCaso("derecha-izquierda"), valores: [50, 40, 70, 60, 80, 55], ultimo: 55 },
  };
  visualizador("vis-rebalancear", {
    ops: ["rebalancear"],
    entradas: [
      { id: "caso", etiqueta: tr("Caso", "Case"), opciones: Object.entries(CASOS).map(([k, c]) => [k, c.texto]), valor: "id" },
      Object.assign({}, VALOR, { valor: 50 }),
    ],
    estadoInicial: ({ caso }) => estadoABB(CASOS[caso].valores, { 50: 3 }),
    mensajeInicial: ({ caso }) => tr(`Acaba de insertarse el ${CASOS[caso].ultimo}: el 50 todavía tiene su altura vieja y quedó desbalanceado. Ejecuta rebalancear(50) y prueba los cuatro casos.`,
      `${CASOS[caso].ultimo} was just inserted: 50 still has its old height and ended up unbalanced. Run rebalance(50) and try the four cases.`),
  });

  // Paso 4: insertar.
  visualizador("vis-insertar", {
    ops: ["insertar"],
    entradas: [Object.assign({}, VALOR, { valor: 5 })],
    estadoInicial: () => estadoAVL([40, 20, 60, 10, 30]),
    mensajeInicial: () => tr(`Inserta 5: al volver de la recursión, el 40 queda en ${factorCargado(true, 2)} y rota. Después prueba 25, 27 y un repetido.`,
      `Insert 5: on the way back from the recursion, 40 ends up at ${factorCargado(true, 2)} and rotates. Then try 25, 27 and a duplicate.`),
  });

  // Paso 5: la revancha (valores ordenados).
  const lote = (hasta) => (s, args, paso) => {
    Object.assign(s, vacio());
    for (let v = 1; v <= hasta; v++) insertarRapido(s, v, paso);
    ver(s, null, { vars: { cantidad: cantidad(s), altura: alt(s, s.raiz) } });
    paso("insertar", 4, tr(`1…${hasta} en orden → altura ${alt(s, s.raiz)}. En un ABB común serían ${hasta} niveles, una lista. Buscar cualquiera mira como mucho ${alt(s, s.raiz)} nodos.`,
      `1…${hasta} in order → height ${alt(s, s.raiz)}. In an ordinary BST it would be ${hasta} levels, a list. Finding any of them looks at ${alt(s, s.raiz)} nodes at most.`), "exito");
  };
  visualizador("vis-revancha", {
    ops: ["insertar"],
    entradas: [Object.assign({}, VALOR, { valor: 8 })],
    codigoInicial: "insertar",
    secundarias: [
      { id: "siete", etiqueta: tr("1…7 en orden", "1…7 in order"), secundaria: true, codigo: "insertar", ejecutar: lote(7) },
      { id: "quince", etiqueta: tr("1…15 en orden", "1…15 in order"), secundaria: true, codigo: "insertar", ejecutar: lote(15) },
    ],
    estadoInicial: () => vacio(),
    mensajeInicial: tr("Los valores ordenados que convertían al ABB en una lista. Pulsa «1…7 en orden» y mira cada rotación.",
      "The sorted values that turned the BST into a list. Press \"1…7 in order\" and watch each rotation."),
  });

  // Paso 6: eliminar.
  visualizador("vis-eliminar", {
    ops: ["eliminar"],
    entradas: [Object.assign({}, VALOR, { valor: 45 })],
    estadoInicial: () => estadoAVL(PARA_ELIMINAR),
    mensajeInicial: () => tr(`Elimina 45: el 30 queda en ${factorCargado(true, 2)} y rota, y al subir, la raíz queda en ${factorCargado(false, 2)} y rota también. Después prueba 75 (dos hijos).`,
      `Remove 45: 30 ends up at ${factorCargado(true, 2)} and rotates, and going up, the root ends up at ${factorCargado(false, 2)} and rotates too. Then try 75 (two children).`),
  });

  // Paso 7: todo junto.
  visualizador("vis-todo", {
    ops: ["insertar", "eliminar", "buscar", "recorrer"],
    entradas: [Object.assign({}, VALOR, { valor: 35, aleatorio: true })],
    estadoInicial: () => estadoAVL([40, 20, 60, 10, 30, 50, 70]),
    mensajeInicial: tr("Inserta y elimina lo que quieras: el árbol se mantiene balanceado solo. Intenta desbalancearlo, y después recórrelo en inorden: sigue saliendo ordenado.",
      "Insert and remove whatever you want: the tree keeps itself balanced. Try to unbalance it, then traverse it in inorder: it still comes out sorted."),
  });

  // ------------------------------------------------------------------
  // Interruptor de la convención del factor de balance
  // ------------------------------------------------------------------
  //
  // Cambia a la vez el texto de la lección (los elementos con data-fb="der-izq"
  // o data-fb="izq-der", y las explicaciones de las preguntas con
  // data-explicacion-izq-der), el código y la animación de cada visualizador y
  // el código completo. Va en cada <span class="selector-fb"></span> de la página.

  function montarInterruptor() {
    const selectores = [...document.querySelectorAll(".selector-fb")];
    const botones = [];
    for (const caja of selectores) {
      caja.classList.add("selector-modo");
      caja.setAttribute("role", "group");
      caja.setAttribute("aria-label", tr("Factor de balance", "Balance factor"));
      for (const [valor, texto] of [["der-izq", tr("der − izq", "right − left")], ["izq-der", tr("izq − der", "left − right")]]) {
        const b = el("button", {
          type: "button",
          text: texto,
          title: valor === "der-izq" ? tr("altura(der) − altura(izq)", "height(right) − height(left)") : tr("altura(izq) − altura(der)", "height(left) − height(right)"),
          onclick: () => cambiar(valor),
        });
        b.dataset.valor = valor;
        botones.push(b);
        caja.append(b);
      }
    }

    // Las explicaciones de la convención por defecto quedan en data-explicacion-der-izq.
    const conAlterna = [...document.querySelectorAll("[data-explicacion-izq-der]")];
    for (const o of conAlterna) o.dataset.explicacionDerIzq = o.dataset.explicacion || "";
    const preguntas = new Set([...document.querySelectorAll(".pregunta [data-fb]"), ...conAlterna].map((n) => n.closest(".pregunta")));

    function aplicar() {
      for (const b of botones) b.setAttribute("aria-pressed", String(b.dataset.valor === conv));
      for (const n of document.querySelectorAll("[data-fb]")) n.hidden = n.dataset.fb !== conv;
      for (const o of conAlterna) o.dataset.explicacion = izqMenosDer() ? o.dataset.explicacionIzqDer : o.dataset.explicacionDerIzq;
    }

    function cambiar(nuevo) {
      if (nuevo === conv) return;
      conv = nuevo;
      try { localStorage.setItem(PREFERENCIA_FB, conv); } catch (e) { /* sin almacenamiento: solo esta visita */ }
      aplicar();
      // Las respuestas que ya se dieron hablaban de la otra convención.
      for (const p of preguntas) {
        if (!p) continue;
        for (const o of p.querySelectorAll(".opcion")) {
          o.classList.remove("correcta", "incorrecta");
          o.removeAttribute("aria-pressed");
        }
        const r = p.querySelector(".respuesta");
        if (r) { r.textContent = ""; r.className = "respuesta"; }
      }
      for (const v of visualizadores) v.usarVariante(izqMenosDer() ? "izq-der" : null);
    }

    aplicar();
  }

  if (typeof document !== "undefined") montarInterruptor();
})();
