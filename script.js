function formatarData(data) {
  return data.toISOString().split('T')[0];
}

// Renderiza o calendário do mês atual
function renderizarCalendario() {
  const calendar = document.getElementById("calendar");
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = hoje.getMonth();

  const primeiroDia = new Date(ano, mes, 1);
  const ultimoDia = new Date(ano, mes + 1, 0);

  let html = "<table><tr>";
  for (let d = 1; d <= ultimoDia.getDate(); d++) {
    const data = new Date(ano, mes, d);
    const dataStr = formatarData(data);
    html += `<td onclick="selecionarDia('${dataStr}')">${d}</td>`;
    if ((data.getDay() + 1) % 7 === 0) html += "</tr><tr>";
  }
  html += "</tr></table>";
  calendar.innerHTML = html;
}

// Ao selecionar um dia
function selecionarDia(data) {
  document.getElementById("selected-date").innerText = data;
  document.getElementById("gasto-form").classList.remove("hidden");

  const gastos = JSON.parse(localStorage.getItem("gastos") || "{}");
  const g = gastos[data];

  document.getElementById("tipo").value = g?.tipo || "pix";
  document.getElementById("valor").value = g?.valor || "";
  document.getElementById("descricao").value = g?.descricao || "";

  // Mostrar imagem se houver
  const previewDiv = document.getElementById("foto-preview");
  previewDiv.innerHTML = "";
  if (g?.imagem) {
    const img = document.createElement("img");
    img.src = g.imagem;
    img.className = "preview";
    previewDiv.appendChild(img);
  }
}

// Salvar gasto
function salvarGasto() {
  const data = document.getElementById("selected-date").innerText;
  const tipo = document.getElementById("tipo").value;
  const valor = parseFloat(document.getElementById("valor").value);
  const descricao = document.getElementById("descricao").value;
  const fotoInput = document.getElementById("foto");

  const reader = new FileReader();
  reader.onloadend = function () {
    const imagem = reader.result;
    salvarNoStorage(data, { tipo, valor, descricao, imagem });
  };

  if (fotoInput.files[0]) {
    reader.readAsDataURL(fotoInput.files[0]);
  } else {
    salvarNoStorage(data, { tipo, valor, descricao, imagem: null });
  }
}

function salvarNoStorage(data, gasto) {
  const gastos = JSON.parse(localStorage.getItem("gastos") || "{}");
  gastos[data] = gasto;
  localStorage.setItem("gastos", JSON.stringify(gastos));
  alert("Gasto salvo!");
}

// Excluir gasto
function excluirGasto() {
  const data = document.getElementById("selected-date").innerText;
  const gastos = JSON.parse(localStorage.getItem("gastos") || "{}");
  delete gastos[data];
  localStorage.setItem("gastos", JSON.stringify(gastos));
  alert("Gasto excluído!");
  document.getElementById("gasto-form").classList.add("hidden");
}

// Página de gráfico
if (location.pathname.includes("grafico.html")) {
  const ctx = document.getElementById("graficoGastos").getContext("2d");
  const gastos = JSON.parse(localStorage.getItem("gastos") || "{}");
  const meses = Array(12).fill(0);
  let totalAno = 0;

  for (let data in gastos) {
    const mes = new Date(data).getMonth();
    meses[mes] += parseFloat(gastos[data].valor || 0);
    totalAno += parseFloat(gastos[data].valor || 0);
  }

  new Chart(ctx, {
    type: "bar",
    data: {
      labels: ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"],
      datasets: [{
        label: "Gastos por mês",
        data: meses,
        backgroundColor: [
          "#1d3557", "#
