export type FoodItem = {
  id: string;
  name: string;
  aliases: string[];
  calories: number; // por 100 g
  protein: number;
  carbs: number;
  fat: number;
  unitName?: string; // ej. "unidad", "rebanada"
  unitGrams?: number; // peso aproximado de una unidad
};

// Valores aproximados por 100 g (o 100 ml en líquidos).
// Los alimentos que se cocinan están en su versión cocida.
// Pueden variar según marca y preparación.
export const FOODS: FoodItem[] = [
  // ── Base original ──
  { id: "huevo", name: "Huevo", aliases: ["huevos", "huevo cocido", "huevo frito"], calories: 143, protein: 12.6, carbs: 0.7, fat: 9.5, unitName: "unidad", unitGrams: 50 },
  { id: "arroz", name: "Arroz cocido", aliases: ["arroz"], calories: 130, protein: 2.7, carbs: 28, fat: 0.3 },
  { id: "pollo", name: "Pechuga de pollo cocida", aliases: ["pollo", "pechuga", "pechuga de pollo"], calories: 165, protein: 31, carbs: 0, fat: 3.6 },
  { id: "vienesa", name: "Vienesa", aliases: ["vienesas", "salchicha", "salchichas"], calories: 280, protein: 11, carbs: 3, fat: 25, unitName: "unidad", unitGrams: 45 },
  { id: "pan", name: "Pan (marraqueta/hallulla)", aliases: ["pan", "marraqueta", "hallulla"], calories: 270, protein: 9, carbs: 54, fat: 2, unitName: "unidad", unitGrams: 100 },
  { id: "palta", name: "Palta", aliases: ["aguacate"], calories: 160, protein: 2, carbs: 9, fat: 15, unitName: "unidad", unitGrams: 150 },
  { id: "fideos", name: "Fideos cocidos", aliases: ["fideo", "pasta", "tallarines", "espagueti"], calories: 158, protein: 5.8, carbs: 31, fat: 0.9 },
  { id: "yogur", name: "Yogur natural", aliases: ["yogur", "yoghurt", "yogurt"], calories: 61, protein: 3.5, carbs: 4.7, fat: 3.3, unitName: "unidad", unitGrams: 125 },
  { id: "leche", name: "Leche entera", aliases: ["leche"], calories: 61, protein: 3.2, carbs: 4.8, fat: 3.3, unitName: "taza", unitGrams: 240 },
  { id: "queso", name: "Queso gauda", aliases: ["queso", "queso laminado"], calories: 356, protein: 25, carbs: 2, fat: 28, unitName: "rebanada", unitGrams: 20 },
  { id: "papa", name: "Papa cocida", aliases: ["papa", "papas", "patata", "papa hervida"], calories: 87, protein: 1.9, carbs: 20, fat: 0.1, unitName: "unidad", unitGrams: 150 },
  { id: "platano", name: "Plátano", aliases: ["platano", "banana", "banano"], calories: 89, protein: 1.1, carbs: 23, fat: 0.3, unitName: "unidad", unitGrams: 120 },
  { id: "manzana", name: "Manzana", aliases: ["manzanas"], calories: 52, protein: 0.3, carbs: 14, fat: 0.2, unitName: "unidad", unitGrams: 180 },
  { id: "avena", name: "Avena (cruda)", aliases: ["avena"], calories: 389, protein: 17, carbs: 66, fat: 7 },
  { id: "carne", name: "Carne de vacuno cocida", aliases: ["carne", "bistec", "vacuno", "carne molida"], calories: 250, protein: 26, carbs: 0, fat: 15 },
  { id: "atun", name: "Atún en agua", aliases: ["atun", "atún"], calories: 116, protein: 26, carbs: 0, fat: 1 },
  { id: "lentejas", name: "Lentejas cocidas", aliases: ["lenteja"], calories: 116, protein: 9, carbs: 20, fat: 0.4 },
  { id: "aceite", name: "Aceite de oliva", aliases: ["aceite"], calories: 884, protein: 0, carbs: 0, fat: 100, unitName: "cucharada", unitGrams: 13 },

  // ── Carnes, pescados y proteínas ──
  { id: "clara", name: "Clara de huevo", aliases: ["clara", "claras"], calories: 52, protein: 11, carbs: 0.7, fat: 0.2, unitName: "unidad", unitGrams: 33 },
  { id: "muslo", name: "Muslo de pollo cocido", aliases: ["muslo", "muslo de pollo", "trutro", "trutro de pollo"], calories: 209, protein: 26, carbs: 0, fat: 10.9 },
  { id: "cerdo", name: "Cerdo cocido (lomo)", aliases: ["cerdo", "chancho", "lomo de cerdo"], calories: 242, protein: 27, carbs: 0, fat: 14 },
  { id: "pavo", name: "Pechuga de pavo cocida", aliases: ["pavo", "pechuga de pavo"], calories: 135, protein: 30, carbs: 0, fat: 1 },
  { id: "jamon", name: "Jamón cocido", aliases: ["jamon", "jamon cocido"], calories: 107, protein: 17, carbs: 1.5, fat: 3.5, unitName: "rebanada", unitGrams: 20 },
  { id: "longaniza", name: "Longaniza / chorizo", aliases: ["longaniza", "chorizo", "chorizos"], calories: 320, protein: 14, carbs: 2, fat: 29, unitName: "unidad", unitGrams: 80 },
  { id: "tocino", name: "Tocino / panceta cocido", aliases: ["tocino", "bacon", "panceta"], calories: 541, protein: 37, carbs: 1.4, fat: 42, unitName: "rebanada", unitGrams: 8 },
  { id: "mortadela", name: "Mortadela", aliases: ["mortadela"], calories: 311, protein: 12, carbs: 3, fat: 28, unitName: "rebanada", unitGrams: 20 },
  { id: "merluza", name: "Pescado blanco cocido (merluza)", aliases: ["merluza", "pescado", "pescado blanco", "reineta"], calories: 105, protein: 22, carbs: 0, fat: 1.7 },
  { id: "salmon", name: "Salmón cocido", aliases: ["salmon"], calories: 206, protein: 22, carbs: 0, fat: 12 },
  { id: "sardinas", name: "Sardinas en lata", aliases: ["sardina", "sardinas"], calories: 208, protein: 25, carbs: 0, fat: 11.5 },
  { id: "camarones", name: "Camarones cocidos", aliases: ["camaron", "camarones", "gamba", "gambas"], calories: 99, protein: 24, carbs: 0.2, fat: 0.3 },
  { id: "tofu", name: "Tofu", aliases: ["tofu"], calories: 76, protein: 8, carbs: 1.9, fat: 4.8 },
  { id: "proteina", name: "Proteína en polvo (whey)", aliases: ["proteina", "proteina en polvo", "whey"], calories: 400, protein: 80, carbs: 8, fat: 6, unitName: "porción", unitGrams: 30 },

  // ── Lácteos y similares ──
  { id: "leche-descremada", name: "Leche descremada", aliases: ["leche descremada", "leche light", "leche semidescremada"], calories: 35, protein: 3.4, carbs: 5, fat: 0.1, unitName: "taza", unitGrams: 240 },
  { id: "leche-almendra", name: "Leche de almendras", aliases: ["leche de almendra", "bebida de almendra"], calories: 17, protein: 0.6, carbs: 0.6, fat: 1.2, unitName: "taza", unitGrams: 240 },
  { id: "yogur-griego", name: "Yogur griego natural", aliases: ["yogur griego", "yogurt griego"], calories: 97, protein: 9, carbs: 3.9, fat: 5, unitName: "unidad", unitGrams: 150 },
  { id: "queso-fresco", name: "Queso fresco", aliases: ["quesillo", "queso fresco"], calories: 270, protein: 18, carbs: 3, fat: 20, unitName: "rebanada", unitGrams: 30 },
  { id: "queso-crema", name: "Queso crema", aliases: ["queso crema"], calories: 342, protein: 6, carbs: 4, fat: 34, unitName: "cucharada", unitGrams: 15 },
  { id: "ricota", name: "Ricota", aliases: ["ricota", "ricotta"], calories: 174, protein: 11, carbs: 3, fat: 13 },
  { id: "mantequilla", name: "Mantequilla", aliases: ["mantequilla"], calories: 717, protein: 0.9, carbs: 0.1, fat: 81, unitName: "cucharada", unitGrams: 14 },
  { id: "crema", name: "Crema de leche", aliases: ["crema", "crema de leche"], calories: 195, protein: 2.7, carbs: 3.7, fat: 19, unitName: "cucharada", unitGrams: 15 },
  { id: "helado", name: "Helado de crema", aliases: ["helado"], calories: 207, protein: 3.5, carbs: 24, fat: 11, unitName: "porción", unitGrams: 70 },
  { id: "manjar", name: "Manjar (dulce de leche)", aliases: ["manjar", "dulce de leche"], calories: 315, protein: 6, carbs: 55, fat: 8, unitName: "cucharada", unitGrams: 20 },

  // ── Panes, cereales y masas ──
  { id: "pan-integral", name: "Pan integral de molde", aliases: ["pan integral"], calories: 247, protein: 13, carbs: 41, fat: 3.4, unitName: "rebanada", unitGrams: 28 },
  { id: "pan-molde", name: "Pan de molde blanco", aliases: ["pan de molde", "pan blanco", "pan lactal"], calories: 265, protein: 9, carbs: 49, fat: 3.2, unitName: "rebanada", unitGrams: 28 },
  { id: "tortilla", name: "Tortilla de trigo", aliases: ["tortilla", "tortilla de trigo", "tortilla de harina", "wrap"], calories: 310, protein: 8, carbs: 50, fat: 8, unitName: "unidad", unitGrams: 45 },
  { id: "galleta-soda", name: "Galletas de agua / soda", aliases: ["galleta de soda", "galletas de soda", "galleta de agua", "galletas de agua"], calories: 430, protein: 9, carbs: 71, fat: 11, unitName: "unidad", unitGrams: 6 },
  { id: "galleta-dulce", name: "Galletas dulces", aliases: ["galleta", "galletas", "galleta dulce", "galletas dulces"], calories: 470, protein: 6, carbs: 70, fat: 18, unitName: "unidad", unitGrams: 10 },
  { id: "cereal", name: "Cereal de desayuno (maíz)", aliases: ["cereal", "cereales", "corn flakes", "cereal de maiz"], calories: 380, protein: 7, carbs: 84, fat: 1.5, unitName: "taza", unitGrams: 30 },
  { id: "granola", name: "Granola", aliases: ["granola"], calories: 471, protein: 10, carbs: 64, fat: 20 },
  { id: "arroz-integral", name: "Arroz integral cocido", aliases: ["arroz integral"], calories: 123, protein: 2.7, carbs: 25.6, fat: 1 },
  { id: "quinoa", name: "Quinoa cocida", aliases: ["quinoa", "quinua"], calories: 120, protein: 4.4, carbs: 21.3, fat: 1.9 },
  { id: "sopaipilla", name: "Sopaipilla", aliases: ["sopaipilla", "sopaipillas"], calories: 380, protein: 6, carbs: 45, fat: 19, unitName: "unidad", unitGrams: 60 },
  { id: "empanada", name: "Empanada de pino (horno)", aliases: ["empanada", "empanadas", "empanada de pino"], calories: 250, protein: 9, carbs: 28, fat: 11, unitName: "unidad", unitGrams: 180 },
  { id: "pizza", name: "Pizza", aliases: ["pizza"], calories: 266, protein: 11, carbs: 33, fat: 10, unitName: "porción", unitGrams: 110 },

  // ── Papas, tubérculos y maíz ──
  { id: "papas-fritas", name: "Papas fritas", aliases: ["papas fritas", "papa frita", "french fries"], calories: 312, protein: 3.4, carbs: 41, fat: 15 },
  { id: "pure", name: "Puré de papas", aliases: ["pure", "pure de papas"], calories: 90, protein: 2, carbs: 14, fat: 3 },
  { id: "camote", name: "Camote cocido", aliases: ["camote", "batata"], calories: 90, protein: 2, carbs: 21, fat: 0.2, unitName: "unidad", unitGrams: 130 },
  { id: "choclo", name: "Choclo (maíz) cocido", aliases: ["choclo", "maiz", "mazorca"], calories: 96, protein: 3.4, carbs: 21, fat: 1.5, unitName: "unidad", unitGrams: 120 },

  // ── Legumbres ──
  { id: "porotos", name: "Porotos cocidos", aliases: ["porotos", "poroto", "frijoles", "frijol"], calories: 127, protein: 8.7, carbs: 22.8, fat: 0.5 },
  { id: "garbanzos", name: "Garbanzos cocidos", aliases: ["garbanzo", "garbanzos"], calories: 164, protein: 8.9, carbs: 27.4, fat: 2.6 },
  { id: "arvejas", name: "Arvejas cocidas", aliases: ["arveja", "arvejas", "guisantes"], calories: 81, protein: 5.4, carbs: 14, fat: 0.4 },
  { id: "porotos-verdes", name: "Porotos verdes cocidos", aliases: ["porotos verdes", "poroto verde", "judias verdes", "ejotes"], calories: 35, protein: 1.9, carbs: 7.9, fat: 0.3 },
  { id: "hummus", name: "Hummus", aliases: ["hummus"], calories: 166, protein: 8, carbs: 14, fat: 10, unitName: "cucharada", unitGrams: 15 },

  // ── Frutos secos y semillas ──
  { id: "almendras", name: "Almendras", aliases: ["almendra", "almendras"], calories: 579, protein: 21, carbs: 22, fat: 50 },
  { id: "nueces", name: "Nueces", aliases: ["nuez", "nueces"], calories: 654, protein: 15, carbs: 14, fat: 65 },
  { id: "mani", name: "Maní", aliases: ["mani", "cacahuate"], calories: 567, protein: 26, carbs: 16, fat: 49 },
  { id: "chia", name: "Semillas de chía", aliases: ["chia", "semillas de chia"], calories: 486, protein: 17, carbs: 42, fat: 31, unitName: "cucharada", unitGrams: 12 },
  { id: "pasas", name: "Pasas", aliases: ["pasa", "uvas pasas"], calories: 299, protein: 3.1, carbs: 79, fat: 0.5 },
  { id: "mantequilla-mani", name: "Mantequilla de maní", aliases: ["mantequilla de mani", "pasta de mani"], calories: 588, protein: 25, carbs: 20, fat: 50, unitName: "cucharada", unitGrams: 16 },

  // ── Frutas ──
  { id: "naranja", name: "Naranja", aliases: ["naranjas"], calories: 47, protein: 0.9, carbs: 11.8, fat: 0.1, unitName: "unidad", unitGrams: 180 },
  { id: "mandarina", name: "Mandarina", aliases: ["mandarinas", "clementina"], calories: 53, protein: 0.8, carbs: 13.3, fat: 0.3, unitName: "unidad", unitGrams: 80 },
  { id: "pera", name: "Pera", aliases: ["peras"], calories: 57, protein: 0.4, carbs: 15.2, fat: 0.1, unitName: "unidad", unitGrams: 170 },
  { id: "uvas", name: "Uvas", aliases: ["uva"], calories: 69, protein: 0.7, carbs: 18, fat: 0.2 },
  { id: "frutillas", name: "Frutillas", aliases: ["frutilla", "fresa", "fresas"], calories: 32, protein: 0.7, carbs: 7.7, fat: 0.3 },
  { id: "sandia", name: "Sandía", aliases: ["sandia"], calories: 30, protein: 0.6, carbs: 7.6, fat: 0.2 },
  { id: "melon", name: "Melón", aliases: ["melon"], calories: 34, protein: 0.8, carbs: 8.2, fat: 0.2 },
  { id: "durazno", name: "Durazno", aliases: ["duraznos", "melocoton"], calories: 39, protein: 0.9, carbs: 9.5, fat: 0.3, unitName: "unidad", unitGrams: 150 },
  { id: "kiwi", name: "Kiwi", aliases: ["kiwis"], calories: 61, protein: 1.1, carbs: 14.7, fat: 0.5, unitName: "unidad", unitGrams: 70 },
  { id: "pina", name: "Piña", aliases: ["pina", "anana"], calories: 50, protein: 0.5, carbs: 13.1, fat: 0.1 },
  { id: "mango", name: "Mango", aliases: ["mangos"], calories: 60, protein: 0.8, carbs: 15, fat: 0.4, unitName: "unidad", unitGrams: 200 },
  { id: "arandanos", name: "Arándanos", aliases: ["arandano", "arandanos", "blueberries"], calories: 57, protein: 0.7, carbs: 14.5, fat: 0.3 },
  { id: "cerezas", name: "Cerezas", aliases: ["cereza"], calories: 63, protein: 1.1, carbs: 16, fat: 0.2 },
  { id: "ciruela", name: "Ciruela", aliases: ["ciruelas"], calories: 46, protein: 0.7, carbs: 11.4, fat: 0.3, unitName: "unidad", unitGrams: 60 },
  { id: "datiles", name: "Dátiles", aliases: ["datil"], calories: 282, protein: 2.5, carbs: 75, fat: 0.4, unitName: "unidad", unitGrams: 8 },

  // ── Verduras ──
  { id: "tomate", name: "Tomate", aliases: ["tomates"], calories: 18, protein: 0.9, carbs: 3.9, fat: 0.2, unitName: "unidad", unitGrams: 120 },
  { id: "lechuga", name: "Lechuga", aliases: ["lechugas"], calories: 15, protein: 1.4, carbs: 2.9, fat: 0.2 },
  { id: "zanahoria", name: "Zanahoria", aliases: ["zanahorias"], calories: 41, protein: 0.9, carbs: 9.6, fat: 0.2, unitName: "unidad", unitGrams: 70 },
  { id: "pepino", name: "Pepino", aliases: ["pepinos"], calories: 15, protein: 0.7, carbs: 3.6, fat: 0.1 },
  { id: "brocoli", name: "Brócoli cocido", aliases: ["brocoli"], calories: 35, protein: 2.4, carbs: 7.2, fat: 0.4 },
  { id: "coliflor", name: "Coliflor cocida", aliases: ["coliflor"], calories: 23, protein: 1.8, carbs: 4.1, fat: 0.5 },
  { id: "espinaca", name: "Espinaca cocida", aliases: ["espinaca", "espinacas"], calories: 23, protein: 3, carbs: 3.8, fat: 0.3 },
  { id: "cebolla", name: "Cebolla", aliases: ["cebollas"], calories: 40, protein: 1.1, carbs: 9.3, fat: 0.1, unitName: "unidad", unitGrams: 110 },
  { id: "pimenton", name: "Pimentón", aliases: ["pimenton", "pimiento"], calories: 31, protein: 1, carbs: 6, fat: 0.3, unitName: "unidad", unitGrams: 120 },
  { id: "zapallo-italiano", name: "Zapallo italiano", aliases: ["zapallo italiano", "zucchini", "zapallito"], calories: 17, protein: 1.2, carbs: 3.1, fat: 0.3 },
  { id: "zapallo", name: "Zapallo", aliases: ["zapallo", "calabaza"], calories: 26, protein: 1, carbs: 6.5, fat: 0.1 },
  { id: "betarraga", name: "Betarraga", aliases: ["betarragas", "remolacha"], calories: 43, protein: 1.6, carbs: 9.6, fat: 0.2 },
  { id: "champinones", name: "Champiñones", aliases: ["champinon", "champinones"], calories: 22, protein: 3.1, carbs: 3.3, fat: 0.3 },
  { id: "repollo", name: "Repollo", aliases: ["repollo", "col"], calories: 25, protein: 1.3, carbs: 5.8, fat: 0.1 },
  { id: "aceitunas", name: "Aceitunas", aliases: ["aceituna", "aceitunas"], calories: 115, protein: 0.8, carbs: 6, fat: 11 },
  { id: "salsa-tomate", name: "Salsa de tomate", aliases: ["salsa de tomate", "pomarola"], calories: 29, protein: 1.3, carbs: 6, fat: 0.3 },
  { id: "mayonesa", name: "Mayonesa", aliases: ["mayonesa", "mayo"], calories: 680, protein: 1, carbs: 1, fat: 75, unitName: "cucharada", unitGrams: 15 },

  // ── Dulces y endulzantes ──
  { id: "azucar", name: "Azúcar", aliases: ["azucar"], calories: 387, protein: 0, carbs: 100, fat: 0, unitName: "cucharada", unitGrams: 12 },
  { id: "miel", name: "Miel", aliases: ["miel"], calories: 304, protein: 0.3, carbs: 82, fat: 0, unitName: "cucharada", unitGrams: 21 },
  { id: "mermelada", name: "Mermelada", aliases: ["mermelada"], calories: 250, protein: 0.4, carbs: 65, fat: 0.1, unitName: "cucharada", unitGrams: 20 },
  { id: "chocolate", name: "Chocolate", aliases: ["chocolate"], calories: 546, protein: 5, carbs: 60, fat: 31 },

  // ── Bebidas (por 100 ml) ──
  { id: "jugo", name: "Jugo de naranja", aliases: ["jugo", "jugo de naranja"], calories: 45, protein: 0.7, carbs: 10.4, fat: 0.2, unitName: "vaso", unitGrams: 200 },
  { id: "bebida", name: "Bebida gaseosa (cola)", aliases: ["bebida", "gaseosa", "coca cola", "cola", "refresco"], calories: 42, protein: 0, carbs: 10.6, fat: 0, unitName: "vaso", unitGrams: 250 },
  { id: "cafe", name: "Café sin azúcar", aliases: ["cafe", "cafe negro"], calories: 1, protein: 0.1, carbs: 0, fat: 0, unitName: "taza", unitGrams: 200 },
  { id: "te", name: "Té sin azúcar", aliases: ["te", "infusion"], calories: 1, protein: 0, carbs: 0.3, fat: 0, unitName: "taza", unitGrams: 200 },
];