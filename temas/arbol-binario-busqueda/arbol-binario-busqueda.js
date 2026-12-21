// Árbol binario de búsqueda: buscar, insertar, recorridos y eliminar (con sus tres casos).
(function () {
  "use strict";

  const { el, tr } = DS;
  const SVG = "http://www.w3.org/2000/svg";
  const MAXIMO = 15; // límites solo para que la animación quepa en pantalla
  const MAX_NIVELES = 7;
  const PASO_X = 50; // entre dos nodos seguidos en inorden
  const ANCHO = 58;
  const ALTO = 42;
  const MARGEN = 14;
  const X_ARBOL = 92; // a la izquierda queda la variable raiz
  const Y_ARBOL = 26; // arriba quedan las marcas de los punteros
  const PASO_SALIDA = 40;
  const EJEMPLO = [50, 30, 70, 20, 40, 60, 80]; // el mismo árbol que arma main()

  // Copia exacta de las funciones de ejemplos/cpp/arbol_binario_busqueda.cpp
  // y de ejemplos/cpp/en/binary_search_tree.cpp.
  const CODIGO = tr({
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
    insertar: `
      bool insertar(int valor) {
          Nodo* padre = nullptr;
          Nodo* actual = raiz;
          while (actual != nullptr) {
              if (valor == actual->valor) {
                  return false;  // sin repetidos, como std::set
              }
              padre = actual;
              if (valor < actual->valor) {
                  actual = actual->izq;
              } else {
                  actual = actual->der;
              }
          }
          Nodo* nuevo = new Nodo(valor);
          if (padre == nullptr) {
              raiz = nuevo;
          } else if (valor < padre->valor) {
              padre->izq = nuevo;
          } else {
              padre->der = nuevo;
          }
          tamano++;
          return true;
      }`,
    eliminar: `
      bool eliminar(int valor) {
          Nodo* padre = nullptr;
          Nodo* actual = raiz;
          while (actual != nullptr && actual->valor != valor) {
              padre = actual;
              actual = (valor < actual->valor) ? actual->izq : actual->der;
          }
          if (actual == nullptr) {
              return false;  // no está
          }
          // Caso 3, dos hijos: copiamos el sucesor (el menor del subárbol
          // derecho) y pasamos a borrar el sucesor, que no tiene hijo izquierdo.
          if (actual->izq != nullptr && actual->der != nullptr) {
              Nodo* padreSucesor = actual;
              Nodo* sucesor = actual->der;
              while (sucesor->izq != nullptr) {
                  padreSucesor = sucesor;
                  sucesor = sucesor->izq;
              }
              actual->valor = sucesor->valor;
              padre = padreSucesor;
              actual = sucesor;
          }
          // Casos 1 y 2, hoja o un solo hijo: el hijo (o nullptr) ocupa su lugar.
          Nodo* hijo = (actual->izq != nullptr) ? actual->izq : actual->der;
          if (padre == nullptr) {
              raiz = hijo;
          } else if (padre->izq == actual) {
              padre->izq = hijo;
          } else {
              padre->der = hijo;
          }
          delete actual;
          tamano--;
          return true;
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
    preorden: `
      void preorden(Nodo* nodo, std::vector<int>& salida) const {
          if (nodo == nullptr) {
              return;
          }
          salida.push_back(nodo->valor);
          preorden(nodo->izq, salida);
          preorden(nodo->der, salida);
      }`,
    postorden: `
      void postorden(Nodo* nodo, std::vector<int>& salida) const {
          if (nodo == nullptr) {
              return;
          }
          postorden(nodo->izq, salida);
          postorden(nodo->der, salida);
          salida.push_back(nodo->valor);
      }`,
  }, {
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
    insertar: `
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
      }`,
    eliminar: `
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
    preorden: `
      void preorder(Node* node, std::vector<int>& output) const {
          if (node == nullptr) {
              return;
          }
          output.push_back(node->value);
          preorder(node->left, output);
          preorder(node->right, output);
      }`,
    postorden: `
      void postorder(Node* node, std::vector<int>& output) const {
          if (node == nullptr) {
              return;
          }
          postorder(node->left, output);
          postorder(node->right, output);
          output.push_back(node->value);
      }`,
  });

  // Nombre de cada función en el idioma de la página (las claves quedan en español).
  const F = tr({}, {
    buscar: "find", insertar: "insert", eliminar: "remove", inorden: "inorder", preorden: "preorder", postorden: "postorder",
    recorridoInorden: "inorderTraversal", recorridoPreorden: "preorderTraversal", recorridoPostorden: "postorderTraversal",
  });
  const nombreF = (clave) => F[clave] || clave;

  // Nombres del C++ que se dibujan (variables, punteros y lados). Los estados
  // usan los de español y se traducen al pintar, así son iguales en los dos idiomas.
  const NOMBRES = {
    valor: "value", actual: "current", padre: "parent", nuevo: "newNode", hijo: "child", sucesor: "successor",
    padreSucesor: "successorParent", nodo: "node", cantidad: "size", altura: "height", raiz: "root", salida: "output", izq: "left", der: "right",
  };
  const ident = (k) => tr(k, NOMBRES[k] || k);
  const traducirVars = (vars) => Object.fromEntries(Object.entries(vars).map(([k, v]) => [ident(k), v]));

  // Cada recorrido: en qué línea se anota el nodo y en qué orden se hacen las tres cosas.
  const RECORRIDOS = {
    inorden: { nombre: tr("Inorden", "Inorder"), publica: "recorridoInorden", orden: ["izq", "nodo", "der"], lineas: { izq: 5, nodo: 6, der: 7 } },
    preorden: { nombre: tr("Preorden", "Preorder"), publica: "recorridoPreorden", orden: ["nodo", "izq", "der"], lineas: { nodo: 5, izq: 6, der: 7 } },
    postorden: { nombre: tr("Postorden", "Postorder"), publica: "recorridoPostorden", orden: ["izq", "der", "nodo"], lineas: { izq: 5, der: 6, nodo: 7 } },
  };

  // ------------------------------------------------------------------
  // Estado: nodos con punteros izq / der (por id), raiz y punteros locales
  // ------------------------------------------------------------------

  function nuevoNodo(s, v) {
    const id = `n${s.siguienteId++}`;
    s.nodos[id] = { v, izq: null, der: null };
    return id;
  }

  // Inserta sin animar (para armar los estados iniciales).
  function insertarDirecto(s, v) {
    let padre = null;
    let actual = s.raiz;
    while (actual != null) {
      if (v === s.nodos[actual].v) return false;
      padre = actual;
      actual = v < s.nodos[actual].v ? s.nodos[actual].izq : s.nodos[actual].der;
    }
    const id = nuevoNodo(s, v);
    if (padre == null) s.raiz = id;
    else if (v < s.nodos[padre].v) s.nodos[padre].izq = id;
    else s.nodos[padre].der = id;
    return true;
  }

  function estadoDesde(valores) {
    const s = { nodos: {}, raiz: null, siguienteId: 1, ptrs: {}, salida: null, vis: {} };
    for (const v of valores) insertarDirecto(s, v);
    return s;
  }

  const cantidad = (s) => contar(s, s.raiz);
  function contar(s, id) {
    return id == null ? 0 : 1 + contar(s, s.nodos[id].izq) + contar(s, s.nodos[id].der);
  }
  function altura(s, id) {
    return id == null ? 0 : 1 + Math.max(altura(s, s.nodos[id].izq), altura(s, s.nodos[id].der));
  }
  function subarbol(s, id) {
    return id == null ? [] : [id, ...subarbol(s, s.nodos[id].izq), ...subarbol(s, s.nodos[id].der)];
  }

  const nombre = (s, id) => (id == null ? "nullptr" : `${tr("nodo", "node")} ${s.nodos[id].v}`);
  const val = (s, id) => s.nodos[id].v;

  // Lo que se resalta en el paso que sigue (se borra al terminar cada operación).
  function ver(s, vis) {
    s.vis = vis;
  }

  function limite(s, clave, paso) {
    paso(clave, 0, tr(`Para que quepa en pantalla, el árbol llega hasta ${MAXIMO} nodos y ${MAX_NIVELES} niveles. Elimina alguno o pulsa Reiniciar.`,
      `So that it fits on screen, the tree goes up to ${MAXIMO} nodes and ${MAX_NIVELES} levels. Remove some or press Reset.`), "error");
    ver(s, { error: true });
  }

  // ------------------------------------------------------------------
  // buscar(valor)
  // ------------------------------------------------------------------

  function animarBuscar(s, valor, paso) {
    const C = "buscar";
    const total = cantidad(s);
    const camino = [];
    const descartados = [];
    let actual = s.raiz;
    s.ptrs = { actual };
    const vars = () => ({ valor, actual: nombre(s, actual) });
    ver(s, { vars: vars(), flecha: "raiz", activo: actual, hueco: actual == null ? { raiz: true } : null });
    paso(C, 2, actual == null
      ? tr("actual = raiz, que es nullptr: el árbol está vacío.", "current = root, which is nullptr: the tree is empty.")
      : tr(`actual = raiz: empezamos por arriba, en el ${val(s, actual)}.`, `current = root: we start at the top, at ${val(s, actual)}.`));
    let comparaciones = 0;
    while (actual != null) {
      const n = s.nodos[actual];
      comparaciones++;
      if (valor === n.v) {
        ver(s, { vars: vars(), camino, descartados, encontrado: actual, salida: "true" });
        paso(C, 5, tr(`¡${valor} == ${n.v}! Está, y bastaron ${comparaciones} comparación(es) de ${total} nodos.`,
          `${valor} == ${n.v}! It's there, and ${comparaciones} comparison(s) out of ${total} nodes were enough.`), "exito");
        s.ptrs = {};
        return;
      }
      const lado = valor < n.v ? "izq" : "der";
      const otro = lado === "izq" ? "der" : "izq";
      descartados.push(...subarbol(s, n[otro]));
      camino.push(actual);
      ver(s, { vars: vars(), camino, descartados, activo: actual, flecha: `${actual}:${lado}` });
      paso(C, lado === "izq" ? 7 : 9, lado === "izq"
        ? tr(`¿${valor} == ${n.v}? No. ${valor} < ${n.v}: si está, está a la izquierda. Todo el subárbol derecho queda descartado.`,
          `${valor} == ${n.v}? No. ${valor} < ${n.v}: if it's there, it's to the left. The whole right subtree is discarded.`)
        : tr(`¿${valor} == ${n.v}? No. ${valor} > ${n.v}: si está, está a la derecha. Todo el subárbol izquierdo queda descartado.`,
          `${valor} == ${n.v}? No. ${valor} > ${n.v}: if it's there, it's to the right. The whole left subtree is discarded.`));
      const padre = actual;
      actual = n[lado];
      s.ptrs.actual = actual;
      ver(s, { vars: vars(), cambio: ["actual"], camino, descartados, activo: actual, hueco: actual == null ? { padre, lado } : null });
      paso(C, lado === "izq" ? 8 : 10, actual == null
        ? tr(`actual = actual->${lado}, que es nullptr: no hay más dónde buscar.`, `current = current->${ident(lado)}, which is nullptr: there's nowhere else to look.`)
        : tr(`actual = actual->${lado}: bajamos al ${val(s, actual)}.`, `current = current->${ident(lado)}: we go down to ${val(s, actual)}.`));
      if (actual == null) {
        ver(s, { vars: vars(), camino, descartados, hueco: { padre, lado, malo: true }, salida: "false", error: true });
        paso(C, 13, tr(`${valor} no está. Solo miramos ${comparaciones} de ${total} nodos: cada comparación descartó un subárbol entero.`,
          `${valor} isn't there. We only looked at ${comparaciones} of ${total} nodes: each comparison discarded a whole subtree.`), "error");
        s.ptrs = {};
        return;
      }
    }
    ver(s, { vars: vars(), hueco: { raiz: true, malo: true }, salida: "false", error: true });
    paso(C, 13, tr(`El árbol está vacío: ${valor} no está.`, `The tree is empty: ${valor} isn't there.`), "error");
    s.ptrs = {};
  }

  // ------------------------------------------------------------------
  // insertar(valor)
  // ------------------------------------------------------------------

  // ¿Cuántos niveles tendría el árbol con el valor nuevo?
  function nivelesCon(s, valor) {
    let d = 1;
    for (let a = s.raiz; a != null; d++) {
      if (valor === s.nodos[a].v) return altura(s, s.raiz);
      a = valor < s.nodos[a].v ? s.nodos[a].izq : s.nodos[a].der;
    }
    return Math.max(d, altura(s, s.raiz));
  }

  function animarInsertar(s, valor, paso, rapido) {
    const C = "insertar";
    const yaEsta = buscarDirecto(s, valor) != null;
    if (!yaEsta && (cantidad(s) >= MAXIMO || nivelesCon(s, valor) > MAX_NIVELES)) {
      limite(s, C, paso);
      return false;
    }
    if (rapido) {
      // Sin recorrer paso a paso: para armar un árbol de golpe.
      const ok = insertarDirecto(s, valor);
      const id = buscarDirecto(s, valor);
      ver(s, { vars: rapido(s), nuevo: id, error: !ok });
      paso(C, ok ? 24 : 6, ok ? tr(`insertar(${valor}): baja hasta un nullptr y se cuelga ahí.`, `insert(${valor}): it goes down to a nullptr and hangs there.`)
        : tr(`insertar(${valor}): ya estaba.`, `insert(${valor}): it was already there.`), ok ? "" : "error");
      return ok;
    }
    let padre = null;
    let actual = s.raiz;
    const camino = [];
    s.ptrs = { padre, actual };
    const vars = () => ({ valor, padre: nombre(s, padre), actual: nombre(s, actual) });
    ver(s, { vars: vars(), flecha: "raiz", activo: actual, hueco: actual == null ? { raiz: true } : null });
    paso(C, 3, actual == null
      ? tr("padre = nullptr y actual = raiz, que es nullptr: el árbol está vacío, el nodo nuevo será la raíz.",
        "parent = nullptr and current = root, which is nullptr: the tree is empty, the new node will be the root.")
      : tr(`padre = nullptr y actual = raiz (${val(s, actual)}). Bajamos como en buscar, recordando de dónde venimos.`,
        `parent = nullptr and current = root (${val(s, actual)}). We go down as in find, remembering where we came from.`));
    while (actual != null) {
      const n = s.nodos[actual];
      if (valor === n.v) {
        ver(s, { vars: vars(), camino, encontrado: actual, salida: "false", error: true });
        paso(C, 6, tr(`${valor} == ${n.v}: ya está en el árbol. No se aceptan repetidos (como std::set): devuelve false.`,
          `${valor} == ${n.v}: it's already in the tree. Duplicates aren't accepted (like std::set): it returns false.`), "error");
        s.ptrs = {};
        return false;
      }
      const lado = valor < n.v ? "izq" : "der";
      padre = actual;
      s.ptrs.padre = padre;
      camino.push(actual);
      ver(s, { vars: vars(), cambio: ["padre"], camino, activo: actual, flecha: `${actual}:${lado}` });
      paso(C, lado === "izq" ? 9 : 11, tr(`padre = actual (${n.v}). ${valor} ${lado === "izq" ? "<" : ">"} ${n.v}: va a la ${lado === "izq" ? "izquierda" : "derecha"}.`,
        `parent = current (${n.v}). ${valor} ${lado === "izq" ? "<" : ">"} ${n.v}: it goes to the ${lado === "izq" ? "left" : "right"}.`));
      actual = n[lado];
      s.ptrs.actual = actual;
      ver(s, { vars: vars(), cambio: ["actual"], camino, activo: actual, hueco: actual == null ? { padre, lado } : null });
      paso(C, lado === "izq" ? 10 : 12, actual == null
        ? tr(`actual = padre->${lado}, que es nullptr: ¡ahí va el nodo nuevo!`, `current = parent->${ident(lado)}, which is nullptr: that's where the new node goes!`)
        : tr(`actual = actual->${lado}: bajamos al ${val(s, actual)}.`, `current = current->${ident(lado)}: we go down to ${val(s, actual)}.`));
    }
    // El nodo nuevo aparece en su lugar, todavía sin enganchar.
    const lado = padre == null ? null : valor < s.nodos[padre].v ? "izq" : "der";
    const id = nuevoNodo(s, valor);
    s.nodos[id].colgar = { padre, lado };
    s.ptrs = { padre, actual, nuevo: id };
    ver(s, { vars: Object.assign(vars(), { nuevo: nombre(s, id) }), cambio: ["nuevo"], camino, nuevo: id });
    paso(C, 15, tr(`new Nodo(${valor}): el nodo se crea con izq y der en nullptr. Todavía nadie apunta a él.`,
      `new Node(${valor}): the node is created with left and right set to nullptr. Nobody points to it yet.`));
    delete s.nodos[id].colgar;
    if (padre == null) {
      s.raiz = id;
      ver(s, { vars: vars(), camino, flecha: "raiz", encontrado: id });
      paso(C, 17, tr(`padre es nullptr: el árbol estaba vacío. raiz = nuevo: ${valor} es la raíz.`, `parent is nullptr: the tree was empty. root = newNode: ${valor} is the root.`));
    } else {
      s.nodos[padre][lado] = id;
      ver(s, { vars: vars(), camino, flecha: `${padre}:${lado}`, encontrado: id });
      paso(C, lado === "izq" ? 19 : 21, tr(`${valor} ${lado === "izq" ? "<" : ">"} ${val(s, padre)}: padre->${lado} = nuevo. Un solo puntero lo engancha al árbol.`,
        `${valor} ${lado === "izq" ? "<" : ">"} ${val(s, padre)}: parent->${ident(lado)} = newNode. A single pointer hooks it into the tree.`));
    }
    s.ptrs = {};
    ver(s, { vars: { valor, cantidad: cantidad(s) }, encontrado: id, salida: "true" });
    paso(C, 24, tr(`tamano++ y devuelve true. Inorden sigue saliendo ordenado: ${inordenDirecto(s).join(", ")}.`,
      `count++ and it returns true. Inorder still comes out sorted: ${inordenDirecto(s).join(", ")}.`), "exito");
    return true;
  }

  function buscarDirecto(s, valor) {
    let a = s.raiz;
    while (a != null && s.nodos[a].v !== valor) a = valor < s.nodos[a].v ? s.nodos[a].izq : s.nodos[a].der;
    return a;
  }

  function inordenDirecto(s, id = s.raiz) {
    return id == null ? [] : [...inordenDirecto(s, s.nodos[id].izq), s.nodos[id].v, ...inordenDirecto(s, s.nodos[id].der)];
  }

  // ------------------------------------------------------------------
  // Recorridos (recursivos, con la pila de llamadas a la vista)
  // ------------------------------------------------------------------

  // Las tres tareas de cada llamada, dichas para el mensaje.
  function tareaTexto(parte, v) {
    if (parte === "nodo") return tr(`anotar el ${v}`, `write down ${v}`);
    return parte === "izq" ? tr("recorrer su izquierdo", "traverse its left subtree") : tr("recorrer su derecho", "traverse its right subtree");
  }
  const ladoTexto = (lado) => (lado === "izq" ? tr("izquierdo", "left") : tr("derecho", "right"));

  // Cada llamada hace tres tareas (su izquierdo, anotarse, su derecho) en el
  // orden del recorrido. En el dibujo, la casilla izq, el valor y la casilla
  // der de cada nodo muestran cuál está en curso y cuáles ya terminó.
  // Se ven la línea que llama a cada hijo, el caso nullptr y el regreso.
  function animarRecorrido(s, tipo, paso) {
    const t = RECORRIDOS[tipo];
    const C = tipo;
    const fn = nombreF(tipo);
    const publica = `${nombreF(t.publica)}()`;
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
      ver(s, Object.assign({
        pila: pila.slice(), enPila: enPila.slice(), visitados: visitados.slice(), vars: {},
        tareas: JSON.parse(JSON.stringify(tareas)), recien, nivel: pila.length - 1,
      }, o));
      recien = null;
    };
    const conVuelta = (texto) => {
      const r = vuelta + texto;
      vuelta = "";
      return r;
    };
    const llamada = (lado) => `${fn}(${ident("nodo")}->${ident(lado)})`;

    function visitar(id, padre, lado) {
      pila.push(`${fn}(${id == null ? "nullptr" : val(s, id)})`);
      if (id == null) {
        if (padre == null) {
          mostrar({ hueco: { raiz: true }, salida: textoSalida() });
          paso(C, 3, tr(`${fn}(nullptr): el árbol está vacío, no hay nada que recorrer. Listo: ${sal} = { }.`,
            `${fn}(nullptr): the tree is empty, there's nothing to traverse. Done: ${sal} = { }.`), "exito");
          pila.pop();
          return;
        }
        mostrar({ activo: padre, hueco: { padre, lado }, flecha: `${padre}:${lado}`, lineaLlamada: t.lineas[lado] });
        paso(C, 3, tr(`El ${val(s, padre)} llama a ${llamada(lado)}, que es nullptr: no tiene hijo ${ladoTexto(lado)}. return: vuelve enseguida.`,
          `${val(s, padre)} calls ${llamada(lado)}, which is nullptr: it has no ${ladoTexto(lado)} child. return: it comes back right away.`));
        pila.pop();
        return;
      }
      const v = val(s, id);
      enPila.push(id);
      tareas[id] = { izq: "pendiente", nodo: "pendiente", der: "pendiente" };
      if (padre == null) {
        const lista = t.orden.map((p) => tareaTexto(p, v));
        mostrar({ activo: id, flecha: "raiz" });
        paso(C, 2, tr(`${fn}(${v}) empieza por la raíz. Sus tres tareas, en este orden: ${lista[0]}, ${lista[1]} y ${lista[2]}.`,
          `${fn}(${v}) starts at the root. Its three tasks, in this order: ${lista[0]}, ${lista[1]} and ${lista[2]}.`));
      }
      for (const parte of t.orden) {
        tareas[id][parte] = "curso";
        if (parte === "nodo") {
          s.salida.push({ id: `s${s.salida.length}`, v, de: id });
          visitados.push(id);
          tareas[id].nodo = "hecha";
          recien = { id, parte };
          mostrar({ activo: id, anotado: id });
          paso(C, t.lineas.nodo, conVuelta(tr(`${sal}.push_back(${v}): se anota el ${v}. ${sal} = ${textoSalida()}.`,
            `${sal}.push_back(${v}): ${v} is written down. ${sal} = ${textoSalida()}.`)));
          continue;
        }
        const hijo = s.nodos[id][parte];
        if (hijo != null) {
          mostrar({ activo: id, flecha: `${id}:${parte}`, siguiente: hijo });
          paso(C, t.lineas[parte], conVuelta(tr(`El ${v} llama a ${llamada(parte)} y se queda esperando en la línea ${t.lineas[parte]}. Bajamos al ${val(s, hijo)}.`,
            `${v} calls ${llamada(parte)} and waits on line ${t.lineas[parte]}. We go down to ${val(s, hijo)}.`)));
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
        const conclusion = tr({
          inorden: "¡De menor a mayor! En un ABB, inorden siempre sale ordenado.",
          preorden: "Cada padre sale antes que sus hijos: insertar en este orden arma el mismo árbol.",
          postorden: "Cada padre sale después de sus hijos: así se liberan los nodos en el destructor.",
        }, {
          inorden: "From smallest to largest! In a BST, inorder always comes out sorted.",
          preorden: "Each parent comes out before its children: inserting in this order builds the same tree.",
          postorden: "Each parent comes out after its children: that's how the nodes are freed in the destructor.",
        })[tipo];
        // Ya volvió: en la pila queda solo la función pública, que devuelve la salida.
        vuelta = "";
        mostrar({ activo: id, salida: salidaCorta(), pila: [publica], enPila: [] });
        paso(C, 8, tr(`${fn}(${v}) termina y ${publica} devuelve ${salidaCorta()}. ${conclusion}`,
          `${fn}(${v}) ends and ${publica} returns ${salidaCorta()}. ${conclusion}`), "exito");
      } else {
        const espera = t.lineas[lado];
        mostrar({ activo: id, flecha: `${padre}:${lado}`, vuelve: padre });
        paso(C, 8, conVuelta(tr(`${fn}(${v}) terminó sus tres tareas: vuelve al ${val(s, padre)}, que esperaba en la línea ${espera}.`,
          `${fn}(${v}) has finished its three tasks: it returns to ${val(s, padre)}, which was waiting on line ${espera}.`)));
      }
      enPila.pop();
      pila.pop();
    }

    visitar(s.raiz, null, null);
  }

  // ------------------------------------------------------------------
  // eliminar(valor): hoja, un hijo o dos hijos
  // ------------------------------------------------------------------

  function animarEliminar(s, valor, paso) {
    const C = "eliminar";
    let padre = null;
    let actual = s.raiz;
    const camino = [];
    const descartados = [];
    s.ptrs = { padre, actual };
    const vars = (extra) => Object.assign({ valor, padre: nombre(s, padre), actual: nombre(s, actual) }, extra || {});
    ver(s, { vars: vars(), flecha: "raiz", activo: actual, hueco: actual == null ? { raiz: true } : null });
    paso(C, 3, actual == null
      ? tr("padre = nullptr y actual = raiz, que es nullptr: el árbol está vacío.", "parent = nullptr and current = root, which is nullptr: the tree is empty.")
      : tr("padre = nullptr y actual = raiz. Primero hay que encontrar el nodo, y también a su padre.", "parent = nullptr and current = root. First we have to find the node, and its parent too."));
    while (actual != null && s.nodos[actual].v !== valor) {
      const n = s.nodos[actual];
      const lado = valor < n.v ? "izq" : "der";
      descartados.push(...subarbol(s, n[lado === "izq" ? "der" : "izq"]));
      camino.push(actual);
      padre = actual;
      s.ptrs.padre = padre;
      ver(s, { vars: vars(), cambio: ["padre"], camino, descartados, activo: actual, flecha: `${actual}:${lado}` });
      paso(C, 5, tr(`${n.v} ≠ ${valor}: padre = actual, y como ${valor} ${lado === "izq" ? "<" : ">"} ${n.v}, seguimos por la ${lado === "izq" ? "izquierda" : "derecha"}.`,
        `${n.v} ≠ ${valor}: parent = current, and since ${valor} ${lado === "izq" ? "<" : ">"} ${n.v}, we continue to the ${lado === "izq" ? "left" : "right"}.`));
      actual = n[lado];
      s.ptrs.actual = actual;
      ver(s, { vars: vars(), cambio: ["actual"], camino, descartados, activo: actual, hueco: actual == null ? { padre, lado } : null });
      paso(C, 6, actual == null ? tr(`actual = padre->${lado}, que es nullptr.`, `current = parent->${ident(lado)}, which is nullptr.`) : `${ident("actual")} = ${val(s, actual)}.`);
      if (actual == null) {
        ver(s, { vars: vars(), camino, descartados, hueco: { padre, lado, malo: true }, salida: "false", error: true });
        paso(C, 9, tr(`actual es nullptr: ${valor} no está en el árbol. No se borra nada: devuelve false.`, `current is nullptr: ${valor} isn't in the tree. Nothing is deleted: it returns false.`), "error");
        s.ptrs = {};
        return;
      }
    }
    if (actual == null) {
      ver(s, { vars: vars(), hueco: { raiz: true, malo: true }, salida: "false", error: true });
      paso(C, 9, tr(`El árbol está vacío: ${valor} no está. Devuelve false.`, `The tree is empty: ${valor} isn't there. It returns false.`), "error");
      s.ptrs = {};
      return;
    }
    const n = s.nodos[actual];
    ver(s, { vars: vars(), camino, descartados, encontrado: actual });
    paso(C, 4, tr(`¡Encontrado! actual = ${valor}${padre == null ? ", la raíz (padre es nullptr)" : `, y su padre es el ${val(s, padre)}`}.`,
      `Found! current = ${valor}${padre == null ? ", the root (parent is nullptr)" : `, and its parent is ${val(s, padre)}`}.`));

    const hijos = (n.izq != null) + (n.der != null);
    if (hijos === 2) {
      // Caso 3: el sucesor (el menor del subárbol derecho) toma su valor.
      ver(s, { vars: vars(), camino, activo: actual, caso: 3 });
      paso(C, 13, tr(`Caso 3: ${valor} tiene dos hijos. No podemos subir a los dos a su lugar: lo reemplaza el valor que le sigue en orden, su sucesor.`,
        `Case 3: ${valor} has two children. We can't move both up to its place: it's replaced by the value that follows it in order, its successor.`));
      let padreSucesor = actual;
      let sucesor = n.der;
      s.ptrs = { padre, actual, padreSucesor, sucesor };
      const varsSuc = () => vars({ padreSucesor: nombre(s, padreSucesor), sucesor: nombre(s, sucesor) });
      ver(s, { vars: varsSuc(), cambio: ["padreSucesor", "sucesor"], camino, activo: sucesor, flecha: `${actual}:der`, caso: 3 });
      paso(C, 15, tr(`El sucesor está en el subárbol derecho (todo lo mayor que ${valor}): sucesor = actual->der = ${val(s, sucesor)}.`,
        `The successor is in the right subtree (everything larger than ${valor}): successor = current->right = ${val(s, sucesor)}.`));
      while (s.nodos[sucesor].izq != null) {
        padreSucesor = sucesor;
        const siguiente = s.nodos[sucesor].izq;
        ver(s, { vars: varsSuc(), cambio: ["padreSucesor"], camino, activo: sucesor, flecha: `${sucesor}:izq`, caso: 3 });
        paso(C, 17, tr(`${val(s, sucesor)} tiene hijo izquierdo, algo todavía menor: seguimos bajando a la izquierda.`,
          `${val(s, sucesor)} has a left child, something even smaller: we keep going down to the left.`));
        sucesor = siguiente;
        s.ptrs.padreSucesor = padreSucesor;
        s.ptrs.sucesor = sucesor;
        ver(s, { vars: varsSuc(), cambio: ["sucesor"], camino, activo: sucesor, caso: 3 });
        paso(C, 18, `${ident("sucesor")} = ${val(s, sucesor)}.`);
      }
      ver(s, { vars: varsSuc(), camino, encontrado: sucesor, caso: 3 });
      paso(C, 16, tr(`${val(s, sucesor)} no tiene hijo izquierdo: es el menor del subárbol derecho, el sucesor de ${valor}.`,
        `${val(s, sucesor)} has no left child: it's the smallest in the right subtree, the successor of ${valor}.`));
      const viejo = n.v;
      n.v = s.nodos[sucesor].v;
      ver(s, { vars: varsSuc(), camino, copia: { de: sucesor, a: actual }, caso: 3 });
      paso(C, 20, tr(`actual->valor = sucesor->valor: el ${n.v} se copia donde estaba el ${viejo}. El orden se mantiene: es mayor que todo lo de la izquierda y menor que el resto de la derecha.`,
        `current->value = successor->value: ${n.v} is copied where ${viejo} was. The order holds: it's larger than everything on the left and smaller than the rest on the right.`));
      padre = padreSucesor;
      actual = sucesor;
      s.ptrs = { padre, actual };
      ver(s, { vars: vars(), cambio: ["padre", "actual"], condenado: actual, caso: 3 });
      paso(C, 22, tr(`Ahora hay que borrar el nodo del sucesor (el ${val(s, actual)} repetido). No tiene hijo izquierdo, así que es un caso 1 o 2.`,
        `Now the successor's node has to be deleted (the duplicate ${val(s, actual)}). It has no left child, so it's case 1 or 2.`));
    }

    // Casos 1 y 2: el hijo (o nullptr) ocupa su lugar.
    const m = s.nodos[actual];
    const hijo = m.izq != null ? m.izq : m.der;
    const ladoPadre = padre == null ? null : s.nodos[padre].izq === actual ? "izq" : "der";
    s.ptrs = { padre, actual, hijo };
    ver(s, { vars: vars({ hijo: nombre(s, hijo) }), cambio: ["hijo"], condenado: actual, activo: hijo, hueco: hijo == null ? { padre: actual, lado: "der" } : null });
    paso(C, 25, hijo == null
      ? tr(`Caso 1: ${m.v} es una hoja, hijo = nullptr. Al padre le basta con dejar de apuntarle.`, `Case 1: ${m.v} is a leaf, child = nullptr. The parent just has to stop pointing to it.`)
      : tr(`Caso 2: ${m.v} tiene un solo hijo, el ${val(s, hijo)}. Ese hijo (con todo su subárbol) sube a ocupar su lugar.`,
        `Case 2: ${m.v} has a single child, ${val(s, hijo)}. That child (with its whole subtree) moves up to take its place.`));

    // Mientras se cambian los punteros, el dibujo queda quieto: el árbol se
    // reacomoda recién después del delete.
    s.congelado = posiciones(s).pos;
    if (padre == null) {
      s.raiz = hijo;
      ver(s, { vars: vars({ hijo: nombre(s, hijo) }), condenado: actual, flecha: "raiz", activo: hijo });
      paso(C, 27, tr(`padre es nullptr: borramos la raíz. raiz = hijo (${nombre(s, hijo)}).`, `parent is nullptr: we're deleting the root. root = child (${nombre(s, hijo)}).`));
    } else {
      s.nodos[padre][ladoPadre] = hijo;
      ver(s, { vars: vars({ hijo: nombre(s, hijo) }), condenado: actual, flecha: hijo == null ? null : `${padre}:${ladoPadre}`, activo: hijo, apuntado: `${padre}:${ladoPadre}` });
      paso(C, ladoPadre === "izq" ? 29 : 31, tr(`padre->${ladoPadre} = hijo: el ${val(s, padre)} ahora apunta ${hijo == null ? "a nullptr" : `al ${val(s, hijo)}`}. Nadie apunta ya al ${m.v}.`,
        `parent->${ident(ladoPadre)} = child: ${val(s, padre)} now points to ${hijo == null ? "nullptr" : val(s, hijo)}. Nobody points to ${m.v} anymore.`));
    }
    const borrado = m.v;
    delete s.nodos[actual];
    delete s.congelado;
    s.ptrs = { padre };
    ver(s, { vars: { valor, padre: nombre(s, padre) } });
    paso(C, 33, tr(`delete actual: se libera la memoria del nodo ${borrado}${hijo == null ? "" : `, y el ${val(s, hijo)} sube a su lugar`}.`,
      `delete current: the memory of node ${borrado} is freed${hijo == null ? "" : `, and ${val(s, hijo)} moves up to its place`}.`));
    s.ptrs = {};
    ver(s, { vars: { valor, cantidad: cantidad(s) }, salida: "true" });
    paso(C, 35, s.raiz == null
      ? tr("tamano-- y devuelve true. El árbol quedó vacío: raiz es nullptr.", "count-- and it returns true. The tree is now empty: root is nullptr.")
      : tr(`tamano-- y devuelve true. Inorden: ${inordenDirecto(s).join(", ")}, sigue ordenado.`, `count-- and it returns true. Inorder: ${inordenDirecto(s).join(", ")}, still sorted.`), "exito");
  }

  // ------------------------------------------------------------------
  // Dibujo
  // ------------------------------------------------------------------

  // Posición de cada nodo: x según su lugar en inorden, y según su profundidad.
  // Es una función pura del estado (las animaciones la usan para fijar el
  // lugar de un nodo que se desengancha).
  function posiciones(s) {
    const pendiente = {};
    for (const [id, n] of Object.entries(s.nodos)) if (n.colgar) pendiente[`${n.colgar.padre}:${n.colgar.lado}`] = id;
    const hijo = (id, lado) => (s.nodos[id][lado] != null ? s.nodos[id][lado] : pendiente[`${id}:${lado}`] || null);
    const raiz = s.raiz != null ? s.raiz : pendiente["null:null"] || null;
    const orden = [];
    const prof = {};
    const visitar = (id, d) => {
      if (id == null || !s.nodos[id]) return;
      visitar(hijo(id, "izq"), d + 1);
      prof[id] = d;
      orden.push(id);
      visitar(hijo(id, "der"), d + 1);
    };
    visitar(raiz, 0);
    const niveles = Math.max(1, ...Object.values(prof).map((d) => d + 1));
    // Con 6 o más niveles, filas más juntas; y con 4 o más, si además se ve la
    // fila de salida de un recorrido (así el paso sigue cabiendo en pantalla).
    const conSalida = Array.isArray(s.salida);
    const nivel = conSalida && niveles > 6 ? 40 : conSalida && niveles > 3 ? 44 : niveles > 5 ? 48 : 60;
    const pos = {};
    orden.forEach((id, k) => { pos[id] = { x: X_ARBOL + k * PASO_X, y: Y_ARBOL + prof[id] * nivel }; });
    // Un dibujo congelado (mientras eliminar cambia punteros) conserva los lugares de antes.
    if (s.congelado) {
      for (const id of Object.keys(s.nodos)) if (s.congelado[id]) pos[id] = Object.assign({}, s.congelado[id], { suelto: !orden.includes(id) });
      const ys = Object.values(pos).map((p) => p.y);
      return { pos, niveles: Math.max(niveles, Math.round((Math.max(...ys) - Y_ARBOL) / nivel) + 1), nivel, n: Math.max(orden.length, Object.keys(pos).length) };
    }
    return { pos, niveles, nivel, n: orden.length };
  }

  let lienzos = 0;

  function crearLienzo(escenario) {
    const n = ++lienzos;
    const svg = document.createElementNS(SVG, "svg");
    svg.innerHTML =
      "<defs>" +
      `<marker id="punta-abb-${n}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z"/></marker>` +
      `<marker id="punta-abb-activa-${n}" class="activa" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z"/></marker>` +
      "</defs>";
    const raiz = el("div", { class: "abb-raiz" }, el("span", { class: "abb-raiz-nombre", text: ident("raiz") }), el("span", { class: "ptr" }));
    const hueco = el("div", { class: "abb-hueco", text: "∅" });
    const tituloSalida = el("span", { class: "abb-titulo-salida", text: ident("salida") });
    const lienzo = el("div", { class: "lienzo-abb", "data-n": n }, svg, raiz, hueco, tituloSalida);
    escenario.append(el("div", { class: "info-abb", "data-alto-estable": true }), el("div", { class: "desliza-abb" }, el("div", { class: "marco-abb" }, lienzo)));
    return lienzo;
  }

  if (typeof window !== "undefined") {
    window.addEventListener("resize", () => {
      for (const lienzo of document.querySelectorAll(".lienzo-abb")) {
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
    const k = Math.max(0.55, Math.min(1, (escenario.clientWidth - 32) / ancho));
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
    if (s.raiz != null && s.nodos[s.raiz]) deseadas.set("raiz", s.raiz);
    for (const [id, n] of Object.entries(s.nodos)) {
      for (const lado of ["izq", "der"]) if (n[lado] != null && s.nodos[n[lado]]) deseadas.set(`${id}:${lado}`, n[lado]);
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
      const activa = vis.flecha === de;
      path.classList.toggle("activa", activa);
      path.classList.toggle("tenue", (vis.descartados || []).includes(a));
      path.setAttribute("marker-end", `url(#punta-abb${activa ? "-activa" : ""}-${n})`);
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
      const [id, lado] = de.split(":");
      const caja = lienzo.querySelector(`.anodo[data-id="${id}"]`);
      if (!caja) continue;
      const celda = caja.querySelector(`.ptr.${lado}`);
      const x1 = caja.offsetLeft + celda.offsetLeft + celda.offsetWidth / 2;
      const y1 = caja.offsetTop + celda.offsetTop + celda.offsetHeight / 2;
      path.setAttribute("d", `M ${x1} ${y1} L ${x2} ${y2}`);
    }
  }

  // Un valor que viaja de un lugar a otro del dibujo (copia del sucesor, push_back).
  function viajar(lienzo, texto, desde, hasta, clase) {
    const ficha = el("div", { class: `abb-ficha ${clase || ""}`, text: texto });
    ficha.style.left = `${desde.x}px`;
    ficha.style.top = `${desde.y}px`;
    lienzo.append(ficha);
    void ficha.offsetWidth;
    ficha.style.left = `${hasta.x}px`;
    ficha.style.top = `${hasta.y}px`;
    setTimeout(() => ficha.remove(), 650);
  }

  function dibujar(escenario, s) {
    const lienzo = escenario.querySelector(".lienzo-abb") || crearLienzo(escenario);
    const vis = s.vis || {};
    const { pos, niveles, nivel, n } = posiciones(s);

    // Arriba del dibujo: llamadas en curso, variables y valor devuelto.
    const malo = vis.salida === "false";
    escenario.querySelector(".info-abb").replaceChildren(
      vis.pila && vis.pila.length
        ? el("div", { class: "pila-llamadas", "aria-label": tr("Llamadas en curso", "Calls in progress") },
          vis.pila.flatMap((texto, k) => [k ? "›" : "", el("span", { class: "llamada", text: texto })]))
        : "",
      DS.variables(traducirVars(vis.vars || { cantidad: cantidad(s) }), (vis.cambio || []).map(ident)),
      vis.caso ? el("span", { class: "abb-caso", text: tr(`caso ${vis.caso}: dos hijos`, `case ${vis.caso}: two children`) }) : "",
      vis.salida != null
        ? el("div", { class: "salida-valor" }, tr("devuelve", "returns"), el("div", { class: `celda ${malo ? "error" : "encontrada"}`, text: vis.salida }))
        : "");

    // La variable raiz, a la izquierda.
    const raiz = lienzo.querySelector(".abb-raiz");
    raiz.style.left = `${MARGEN}px`;
    raiz.style.top = `${Y_ARBOL}px`;
    raiz.querySelector(".ptr").classList.toggle("nulo", s.raiz == null);
    raiz.classList.toggle("activa", vis.flecha === "raiz");

    // Nodos: se deslizan a su lugar; los nuevos aparecen con un pop y los borrados se desvanecen.
    const vivos = new Set(Object.keys(s.nodos));
    for (const caja of lienzo.querySelectorAll(".anodo[data-id]")) if (!vivos.has(caja.dataset.id)) retirar(caja);
    const enPila = new Set(vis.enPila || []);
    // En un recorrido, cada nodo anotado lleva su turno en la salida (1, 2, 3…).
    const turno = {};
    (s.salida || []).forEach((x, k) => { turno[x.de] = k + 1; });
    for (const [id, nodo] of Object.entries(s.nodos)) {
      const p = pos[id];
      if (!p) continue;
      let caja = lienzo.querySelector(`.anodo[data-id="${id}"]`);
      let clase = "anodo";
      if (!caja) {
        caja = el("div", { class: "anodo", "data-id": id },
          el("span", { class: "valor" }), el("span", { class: "ptr izq" }), el("span", { class: "ptr der" }));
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
        if (valor.textContent && vis.copia && vis.copia.a === id) {
          const de = pos[vis.copia.de];
          viajar(lienzo, nodo.v, { x: de.x + 8, y: de.y + 2 }, { x: p.x + 8, y: p.y + 2 }, "copia");
        }
        valor.textContent = nodo.v;
      }
      for (const lado of ["izq", "der"]) {
        const celda = caja.querySelector(`.ptr.${lado}`);
        celda.classList.toggle("nulo", nodo[lado] == null);
        celda.classList.toggle("resaltado", vis.flecha === `${id}:${lado}` || vis.apuntado === `${id}:${lado}`);
      }
      // Las tres tareas de su llamada en un recorrido: casilla izq, valor y casilla der.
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
      if (p.suelto || nodo.colgar) clase += " suelto";
      if (vis.activo === id) clase += " activo";
      if (vis.siguiente === id || vis.vuelve === id) clase += " camino";
      if (vis.encontrado === id) clase += " encontrado";
      if (vis.condenado === id) clase += " condenado";
      if (vis.anotado === id) clase += " anotado";
      if ((vis.camino || []).includes(id)) clase += " camino";
      if ((vis.descartados || []).includes(id)) clase += " descartado";
      if ((vis.visitados || []).includes(id)) clase += " visitado";
      if (enPila.has(id)) clase += " en-pila";
      if (vis.copia && vis.copia.a === id) clase += " copiado";
      caja.className = clase;
    }

    // El hueco nullptr donde termina una búsqueda o un recorrido.
    const hueco = lienzo.querySelector(".abb-hueco");
    let fondo = Y_ARBOL + (niveles - 1) * nivel + ALTO;
    if (vis.hueco) {
      const h = vis.hueco.raiz || !pos[vis.hueco.padre]
        ? { x: X_ARBOL + 12, y: Y_ARBOL + 8 }
        : { x: pos[vis.hueco.padre].x + (vis.hueco.lado === "izq" ? -PASO_X * 0.55 : PASO_X * 0.55) + 12, y: pos[vis.hueco.padre].y + ALTO + 10 };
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
        if (vis.hueco && (k === "actual" || k === "hijo")) (marcas.hueco = marcas.hueco || []).push(k);
        continue;
      }
      if (pos[destino]) (marcas[destino] = marcas[destino] || []).push(k);
    }
    const presentes = new Set();
    for (const [donde, nombres] of Object.entries(marcas)) {
      // Sobre un nodo, la marca termina en su centro (el ↓ queda justo a la
      // izquierda): así no tapa la punta de la flecha que entra al nodo.
      const x = donde === "hueco" ? parseFloat(hueco.style.left) + 17 : pos[donde].x + ANCHO / 2 - 1;
      const y = donde === "hueco" ? parseFloat(hueco.style.top) - 17 : pos[donde].y - 17;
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

    // El vector salida de los recorridos, debajo del árbol.
    const titulo = lienzo.querySelector(".abb-titulo-salida");
    const ySalida = fondo + 10;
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
        celda.style.left = `${origen.x + 10}px`;
        celda.style.top = `${origen.y + 4}px`;
        lienzo.append(celda);
        void celda.offsetWidth;
      }
      celda.style.left = `${destino.x}px`;
      celda.style.top = `${destino.y}px`;
      celda.classList.toggle("reciente", vis.anotado === x.de && k === s.salida.length - 1);
    });

    // Tamaño del dibujo y sacudida si hubo un error.
    const derecha = Math.max(X_ARBOL + Math.max(1, n) * PASO_X + 20, conSalida ? X_ARBOL + (s.salida.length + 1) * PASO_SALIDA : 0,
      ...Object.values(pos).map((p) => p.x + ANCHO + 10));
    const ancho = Math.max(300, derecha + MARGEN);
    const alto = conSalida ? ySalida + 38 : fondo + 10;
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

  const VALOR = { id: "valor", etiqueta: tr("Valor", "Value"), min: 0, max: 99, valor: 60 };
  // Elegir otro recorrido muestra enseguida su código, en qué orden visita y qué botón lo ejecuta.
  const PARTES = tr({ izq: "el subárbol izquierdo", nodo: "el nodo", der: "el subárbol derecho" }, { izq: "the left subtree", nodo: "the node", der: "the right subtree" });
  const TIPO = {
    id: "tipo", etiqueta: tr("Recorrido", "Traversal"), opciones: Object.entries(RECORRIDOS).map(([k, t]) => [k, t.nombre]), valor: "inorden",
    alCambiar: (s, { tipo }) => ({
      codigo: tipo,
      mensaje: tr(`${RECORRIDOS[tipo].nombre}: primero ${RECORRIDOS[tipo].orden.map((x) => PARTES[x]).join(", después ")}. Pulsa Ejecutar para verlo.`,
        `${RECORRIDOS[tipo].nombre}: first ${RECORRIDOS[tipo].orden.map((x) => PARTES[x]).join(", then ")}. Press Run to see it.`),
    }),
  };

  const conValor = (f) => `${nombreF(f)}(${ident("valor")})`;
  const OPS = {
    buscar: { etiqueta: conValor("buscar"), usa: ["valor"], ejecutar(s, { valor }, paso) { s.salida = null; animarBuscar(s, valor, paso); } },
    insertar: { etiqueta: conValor("insertar"), usa: ["valor"], ejecutar(s, { valor }, paso) { s.salida = null; animarInsertar(s, valor, paso); } },
    eliminar: { etiqueta: conValor("eliminar"), usa: ["valor"], ejecutar(s, { valor }, paso) { s.salida = null; animarEliminar(s, valor, paso); } },
    recorrer: {
      etiqueta: ({ tipo }) => `${nombreF(RECORRIDOS[tipo].publica)}()`,
      usa: ["tipo"],
      codigo: "inorden",
      ejecutar(s, { tipo }, paso) { animarRecorrido(s, tipo, paso); },
    },
  };

  function visualizador(contenedor, opciones) {
    const claves = new Set();
    for (const op of opciones.ops) {
      if (op === "recorrer") ["inorden", "preorden", "postorden"].forEach((k) => claves.add(k));
      else claves.add(op);
    }
    for (const op of opciones.secundarias || []) claves.add(op.codigo);
    DS.tema({
      contenedor,
      incremental: true,
      dibujar,
      codigo: Object.fromEntries([...claves].map((k) => [k, CODIGO[k]])),
      tituloCodigo: (clave) => `${tr("ArbolBinarioBusqueda", "BinarySearchTree")}::${nombreF(clave)}()`,
      codigoInicial: opciones.codigoInicial,
      mensajeInicial: opciones.mensajeInicial,
      estadoInicial: opciones.estadoInicial,
      entradas: opciones.entradas,
      operaciones: opciones.ops.map((id) => Object.assign({ id, codigo: id }, OPS[id], opciones.extra && opciones.extra[id]))
        .concat(opciones.secundarias || []),
    });
  }

  // Paso 1: buscar.
  visualizador("vis-buscar", {
    ops: ["buscar"],
    entradas: [Object.assign({}, VALOR, { valor: 60 })],
    estadoInicial: () => estadoDesde(EJEMPLO),
    mensajeInicial: tr("El árbol de main(). Busca 60 (está) y 65 (no está): cuenta cuántos nodos mira.",
      "The tree from main(). Find 60 (it's there) and 65 (it isn't): count how many nodes it looks at."),
  });

  // Paso 2: insertar.
  visualizador("vis-insertar", {
    ops: ["insertar"],
    entradas: [Object.assign({}, VALOR, { valor: 65 })],
    estadoInicial: () => estadoDesde(EJEMPLO),
    mensajeInicial: tr("Inserta 65 (entre 60 y 70), luego 10 y 99. Prueba también un repetido, como 40.",
      "Insert 65 (between 60 and 70), then 10 and 99. Also try a duplicate, like 40."),
  });

  // Paso 3: recorridos.
  visualizador("vis-recorridos", {
    ops: ["recorrer"],
    entradas: [TIPO],
    codigoInicial: ({ tipo }) => tipo,
    estadoInicial: () => estadoDesde(EJEMPLO),
    mensajeInicial: tr("Elige un recorrido y ejecútalo: cada nodo hace sus tres tareas en orden y, mientras baja a un hijo, se queda esperando en la pila de llamadas.",
      "Choose a traversal and run it: each node does its three tasks in order and, while it goes down to a child, it waits on the call stack."),
  });

  // Paso 4: eliminar una hoja o un nodo con un solo hijo.
  visualizador("vis-eliminar", {
    ops: ["eliminar"],
    entradas: [Object.assign({}, VALOR, { valor: 20 })],
    estadoInicial: () => estadoDesde([50, 30, 70, 20, 40, 80]),
    mensajeInicial: tr("Elimina 20 (una hoja) y después 70 (tiene un solo hijo, el 80).", "Remove 20 (a leaf) and then 70 (it has a single child, 80)."),
  });

  // Paso 5: eliminar un nodo con dos hijos (el sucesor).
  visualizador("vis-eliminar-dos", {
    ops: ["eliminar"],
    entradas: [Object.assign({}, VALOR, { valor: 50 })],
    estadoInicial: () => estadoDesde([50, 30, 70, 20, 40, 60, 80, 65]),
    mensajeInicial: tr("Elimina 50, la raíz: tiene dos hijos. Su sucesor es el 60, que además tiene un hijo (el 65).",
      "Remove 50, the root: it has two children. Its successor is 60, which also has a child (65)."),
  });

  // Paso 6: la forma importa (altura).
  const conAltura = (s) => ({ cantidad: cantidad(s), altura: altura(s, s.raiz) });
  const lote = (valores, explicacion) => (s, args, paso) => {
    Object.assign(s, estadoDesde([]));
    for (const v of valores) animarInsertar(s, v, paso, conAltura);
    ver(s, { vars: conAltura(s) });
    paso("insertar", 0, explicacion(altura(s, s.raiz)), "exito");
  };
  visualizador("vis-forma", {
    ops: ["buscar"],
    entradas: [Object.assign({}, VALOR, { valor: 7 })],
    codigoInicial: "insertar",
    secundarias: [
      {
        id: "en-orden",
        etiqueta: tr("1…7 ordenados", "1…7 sorted"),
        secundaria: true,
        codigo: "insertar",
        ejecutar: lote([1, 2, 3, 4, 5, 6, 7], (h) => tr(`1, 2, 3, 4, 5, 6, 7 → altura ${h}: cada valor fue a la derecha del anterior. ¡Es una lista! Buscar el 7 recorre los 7 nodos: O(n).`,
          `1, 2, 3, 4, 5, 6, 7 → height ${h}: each value went to the right of the previous one. It's a list! Finding 7 goes through all 7 nodes: O(n).`)),
      },
      {
        id: "balanceado",
        etiqueta: tr("1…7 mezclados", "1…7 shuffled"),
        secundaria: true,
        codigo: "insertar",
        ejecutar: lote([4, 2, 6, 1, 3, 5, 7], (h) => tr(`4, 2, 6, 1, 3, 5, 7 → altura ${h}: los mismos valores en otro orden. Buscar cualquiera mira como mucho ${h} nodos: O(log n).`,
          `4, 2, 6, 1, 3, 5, 7 → height ${h}: the same values in another order. Finding any of them looks at ${h} nodes at most: O(log n).`)),
      },
    ],
    estadoInicial: () => estadoDesde([]),
    mensajeInicial: tr("Arma el árbol con los mismos 7 valores en dos órdenes distintos y compara su altura. Después busca el 7 en cada uno.",
      "Build the tree with the same 7 values in two different orders and compare their height. Then find 7 in each one."),
  });

  // Paso 7: todo junto.
  visualizador("vis-todo", {
    ops: ["insertar", "buscar", "eliminar", "recorrer"],
    entradas: [Object.assign({}, VALOR, { valor: 45, aleatorio: true }), TIPO],
    estadoInicial: () => estadoDesde(EJEMPLO),
    mensajeInicial: tr("El árbol de main(). Prueba eliminar la raíz varias veces seguidas, o vaciarlo y llenarlo de nuevo.",
      "The tree from main(). Try removing the root several times in a row, or emptying it and filling it again."),
  });
})();
