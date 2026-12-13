const passosAndroid = [
  ["Abre no Chrome ou Brave.", "Não uses o modo privado."],
  ["No menu ⋮, toca em «Instalar aplicação»", "ou «Adicionar ao ecrã principal»."],
  ["Confirma a instalação.", "O ícone fica no ecrã principal."],
];

const passosIphone = [
  ["Abre o catálogo no Safari.", "Toca em «Partilhar»."],
  ["Escolhe «Adicionar ao ecrã principal».", "Se aparecer «Abrir como aplicação web», ativa."],
  ["Toca em «Adicionar».", "O ícone fica no ecrã principal."],
];

export function ktPassosInstalacao(jsx, sistema) {
  function lista(id, nome, passos) {
    const inativa = id !== sistema;
    return jsx.jsx("ol", {
      "aria-label": "Passos no " + nome,
      role: "list",
      "aria-hidden": inativa ? "true" : undefined,
      "data-kt-lista-inativa": inativa ? "" : undefined,
      children: passos.map(([frase, detalhe], i) => jsx.jsxs("li", {
        children: [
          jsx.jsx("span", {children: frase}),
          jsx.jsx("span", {children: detalhe}),
        ],
      }, i))
    }, id);
  }
  return jsx.jsxs("div", {
    "data-kt-passos-pareados": "",
    children: [
      lista("android", "Android", passosAndroid),
      lista("ios", "iPhone", passosIphone),
    ]
  });
}
