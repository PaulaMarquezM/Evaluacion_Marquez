export const examenes = [
  { id: "EXA-01", nombre: "Biometría hemática", muestra: "Sangre", disponible: true },
  { id: "EXA-02", nombre: "Elemental y microscópico de orina", muestra: "Orina", disponible: true },
  { id: "EXA-03", nombre: "Coproparasitario", muestra: "Heces", disponible: true },
  { id: "EXA-04", nombre: "Perfil lipídico", muestra: "Sangre", disponible: true },
  { id: "EXA-05", nombre: "Hormona tiroidea (TSH)", muestra: "Sangre", disponible: false },
];

export const parametros = {
  "EXA-01": [
    { codigo: "HGB", nombre: "Hemoglobina", tipo: "numerico", unidad: "g/dL", min: 12, max: 16, decimales: 1 },
    { codigo: "HCT", nombre: "Hematocrito", tipo: "numerico", unidad: "%", min: 36, max: 48, decimales: 1 },
    { codigo: "WBC", nombre: "Leucocitos", tipo: "numerico", unidad: "x10³/µL", min: 4.5, max: 11, decimales: 2 },
    { codigo: "PLT", nombre: "Plaquetas", tipo: "numerico", unidad: "x10³/µL", min: 150, max: 400, decimales: 0 },
  ],
  "EXA-02": [
    { codigo: "COLOR", nombre: "Color", tipo: "cualitativo", valores: ["Amarillo claro", "Amarillo", "Ámbar"] },
    { codigo: "ASPECTO", nombre: "Aspecto", tipo: "cualitativo", valores: ["Transparente", "Ligeramente turbio"] },
    { codigo: "DENS", nombre: "Densidad", tipo: "numerico", unidad: "", min: 1.005, max: 1.03, decimales: 3 },
    { codigo: "PH", nombre: "pH", tipo: "numerico", unidad: "", min: 5, max: 8, decimales: 1 },
  ],
  "EXA-03": [
    { codigo: "CONSIST", nombre: "Consistencia", tipo: "cualitativo", valores: ["Formada", "Blanda"] },
    { codigo: "COLORH", nombre: "Color", tipo: "cualitativo", valores: ["Café", "Café claro", "Amarillento"] },
    { codigo: "PHH", nombre: "pH", tipo: "numerico", unidad: "", min: 6, max: 7.5, decimales: 1 },
  ],
  "EXA-04": [
    { codigo: "COL", nombre: "Colesterol total", tipo: "numerico", unidad: "mg/dL", min: 125, max: 200, decimales: 0 },
    { codigo: "HDL", nombre: "Colesterol HDL", tipo: "numerico", unidad: "mg/dL", min: 40, max: 60, decimales: 0 },
    { codigo: "TRIG", nombre: "Triglicéridos", tipo: "numerico", unidad: "mg/dL", min: 50, max: 150, decimales: 0 },
  ],
};
