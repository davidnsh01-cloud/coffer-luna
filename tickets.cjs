const crypto=require('crypto'),E=require('./economy.js')
module.exports=function redeem(data,uid,x){
if(!process.env.COFFER_PUBLIC_KEY)return 'Сервер Coffer ещё не подключён. Бонусы можно проверить в одиночной игре.'
try{
if(!Number.isInteger(x.id)||!data.s.players[uid]?.ids.includes(x.id))return 'Выбери свой город'
let [raw,sig,...extra]=x.n.split('.')
const key=crypto.createPublicKey(Buffer.from(process.env.COFFER_PUBLIC_KEY,'base64'))
if(extra.length||key.asymmetricKeyType!=='ed25519'||!crypto.verify(null,Buffer.from(raw),key,Buffer.from(sig,'base64url')))return 'Неверная подпись'
const {event,player,medal,expires,game}=JSON.parse(Buffer.from(raw,'base64url'))
if(game!=='terra-v1'||player!==uid||typeof event!=='string'||!/^[A-Za-z0-9_-]{8,80}$/.test(event)||!Number.isSafeInteger(expires)||expires<=Date.now())return 'Талон устарел или выдан другому игроку'
data.used??={}
if(data.used['e:'+event])return 'Этот талон уже использован'
let result=E.bonus(data.s.towns[x.id],medal)
if(!result)data.used['e:'+event]=true
return result
}catch{return 'Не удалось прочитать талон'}}
