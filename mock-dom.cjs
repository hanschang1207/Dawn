// Lightweight persistent DOM for logic tests. No layout engine.
module.exports=function(){
 const els=Object.create(null),saved=Object.create(null)
 const localStorage={
  getItem:k=>saved[k]??null,setItem:(k,v)=>{saved[k]=String(v)},
  removeItem:k=>{delete saved[k]},clear:()=>{for(const k of Object.keys(saved))delete saved[k]}
 }
 function element(){
  return {innerHTML:'',textContent:'',hidden:false,disabled:false,open:false,checked:false,value:'',
   style:{},append(){},remove(){},showModal(){this.open=true},close(){this.open=false},
   get innerText(){return this.innerHTML.replace(/<[^>]+>/g,'')}}
 }
 const document={getElementById:id=>els[id]??=element(),createElement:element,querySelector:element}
 return {document,localStorage,els,saved,setTimeout:()=>{}}
}
