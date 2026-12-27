// Wat een transpondercode betekent. Alleen codes met een vaste afspraak krijgen een betekenis; de rest is een volgnummer van de verkeersleiding en tonen we niet.
import {_} from './taal.js';
const AMERIKA=ll=>ll&&ll[0]<-52&&ll[0]>-170&&ll[1]>14;
export const NOOD={7700:['Noodgeval','De bemanning meldt een noodgeval aan boord. Dat kan van alles zijn, van een zieke passagier tot een technisch probleem.'],7600:['Radio uitgevallen','Het vliegtuig heeft geen werkend radiocontact met de verkeersleiding. Het vliegt dan volgens vaste afspraken verder.'],7500:['Mogelijke kaping','Deze code staat voor onwettig ingrijpen aan boord. Hij wordt soms per ongeluk ingesteld.']};
export function squawk(c,ll){if(!/^[0-7]{4}$/.test(c||''))return null;const N=NOOD[c];if(N)return{c,kort:_(N[0]),lang:_(N[1]),nood:true};const vs=AMERIKA(ll),V=vs?{1200:['Vliegt op zicht','De standaardcode in Noord-Amerika voor vluchten op zicht zonder eigen code.'],7400:['Drone zonder verbinding','Een onbemand toestel is de verbinding met zijn bestuurder kwijt.']}:{7000:['Vliegt op zicht','De standaardcode in Europa voor vluchten op zicht zonder eigen code. Vaak een sport- of lesvliegtuig.'],7004:['Stuntvliegen','Wordt in onder meer het Verenigd Koninkrijk gebruikt voor stunt- en showvluchten.']};
  const v=V[+c]&&String(+c).padStart(4,'0')===c?V[+c]:null;
  return v?{c,kort:_(v[0]),lang:_(v[1])}:null}
