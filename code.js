
// Máscara de telefone
document.getElementById('telefone').addEventListener('input', function (e) {
      let v = e.target.value.replace(/\D/g, "");
      v = v.replace(/^(\d{2})(\d)/g, "($1) $2");
      v = v.replace(/(\d{5})(\d)/, "$1-$2");
      e.target.value = v;
});

// Máscara de CNPJ
document.getElementById('cnpj').addEventListener('input', function (e) {
      let v = e.target.value.replace(/\D/g, "");
      v = v.replace(/^(\d{2})(\d)/, "$1.$2");
      v = v.replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3");
      v = v.replace(/\.(\d{3})(\d)/, ".$1/$2");
      v = v.replace(/(\d{4})(\d)/, "$1-$2");
      e.target.value = v;
});

// Conexão com Back end
    //6LcsSj4sAAAAAMUGtJuMTGROQQXmh7fgBNIsjhBa
    //6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI
const btnTwo = document.getElementById('sendConfirmation');
const btnOne = document.getElementById('input-submit');
const form = document.getElementById('my-form');
const code = document.getElementById('code');
let userInfo

form.addEventListener('submit', async function(e){
  e.preventDefault(); 
  
  
  const captcha = grecaptcha.getResponse();
  if(captcha.length === 0) return alert("Por favor, confirme que você não é um robô!");

  const formData = new FormData(form); 

  const dados = Object.fromEntries(formData.entries());
  const { nome, email, senha, cnpj, telefone } = dados;
  
  if(!nome || !email || !senha || !cnpj || !telefone) return alert("Por favor, preencha todos os campos!");

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return alert("Por favor, digite um email válido!");
  if (senha.trim().length < 6) return alert("Senha deve ter no mínimo 6 caracteres!");
  if (telefone.length < 15) return alert("Por favor, digite um número de telefone válido!");
  if (cnpj.length < 18) return alert("Por favor, digite um cnpj válido!");

  
  btnOne.value = 'Enviando...'
  btnOne.disabled = true;
 try {
  const Response = await  fetch('https://pay-blue.onrender.com/vendaerp/create', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(dados)
 })
 
 if (Response.status != 200) {
    throw new Error(`Erro na requisição: ${Response.data}`)
 }

    form.classList.add('HIDE')
    code.classList.remove('HIDE')
    code.classList.add('SHOW')
    userInfo = { nome, email, cnpj, telefone } 
 } catch(error) {
  console.error(error)
  grecaptcha.reset();
     btnOne.value = 'Comece a usar'
     btnOne.disabled = false;
 return  alert(`Erro ao criar conta: ${error.message || error.response.data}`)
 }

});

async function SendConfirmation() {
  const code = document.getElementById('codeinput');
  if (!code) return alert("Campo de código não encontrado");

  btnTwo.innerText = "Enviando..."
  btnTwo.disabled = true;
  try {
    const Response = await fetch('https://pay-blue.onrender.com/vendaerp/confirm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        nome: userInfo.nome,
        email: userInfo.email,
        telefone: userInfo.telefone,
        cnpj: userInfo.cnpj, 
        token: code.value
      })
    });

    if (Response.status !== 200) throw new Error(`Erro ao confirmar código: ${Response.data}`);

    const data = await Response.json();
    window.location.href = data.link;

  } catch(error) {
    console.error(error);
    return alert(`Erro ao validar código: ${error.message || error.response.data}`);
  } finally {
    btnTwo.innerText = "Enviar"
    btnTwo.disabled = false;
  }
};



