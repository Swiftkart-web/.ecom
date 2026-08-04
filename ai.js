const chat = document.getElementById("chat");
const input = document.getElementById("question");
const send = document.getElementById("send");

send.onclick = askAI;

input.addEventListener("keypress", e=>{
if(e.key==="Enter") askAI();
});

function askAI(){

let text=input.value.trim();

if(text==="") return;

chat.innerHTML+=`
<div class="user">
${text}
</div>
`;

input.value="";

let reply="Sorry, I don't understand.";

let q=text.toLowerCase();

if(q.includes("hello")||q.includes("hi"))
reply="Hello 👋 How can I help you?";

else if(q.includes("what is swiftkart"))
reply="SwiftKart is your online shopping platform.";

else if(q.includes("order"))
reply="Open Orders from the menu to check your order status.";

else if(q.includes("cart"))
reply="Your cart stores products before checkout.";

else if(q.includes("payment"))
reply="SwiftKart supports secure online payments.";

else if(q.includes("delivery"))
reply="Delivery time depends on your location.";

else if(q.includes("thank"))
reply="You're welcome 😊";

setTimeout(()=>{

chat.innerHTML+=`
<div class="bot">
${reply}
</div>
`;

chat.scrollTop=chat.scrollHeight;

},500);

chat.scrollTop=chat.scrollHeight;

}