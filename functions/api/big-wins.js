const GAMES = Object.freeze({
  "crazy-time": { name:"Crazy Time", provider:"Evolution", feed:"crazytime-history.json", sourcePage:"https://casinodrop.com/tracker/crazytime/", outcome:"sector", multiplier:"payout" },
  "funky-time": { name:"Funky Time", provider:"Evolution", feed:"funkytime-history.json", sourcePage:"https://casinodrop.com/tracker/funkytime/", outcome:"sector", multiplier:"payout" },
  "ice-fishing": { name:"Ice Fishing", provider:"Evolution", feed:"icefishing-history.json", sourcePage:"https://casinodrop.com/tracker/icefishing/", outcome:"sector", multiplier:"final_multiplier" },
  "lightning-storm": { name:"Lightning Storm", provider:"Evolution", feed:"lightningstorm-history.json", sourcePage:"https://casinodrop.com/tracker/lightningstorm/", outcome:"outcome", multiplier:"payout" },
  "dream-catcher": { name:"Dream Catcher", provider:"Evolution", feed:"dreamcatcher-history.json", sourcePage:"https://casinodrop.com/tracker/dreamcatcher/", outcome:"outcome", multiplier:"total_multiplier" },
  "monopoly-live": { name:"Monopoly Live", provider:"Evolution", feed:"monopoly-history.json", sourcePage:"https://casinodrop.com/tracker/monopoly/", outcome:"sector", multiplier:"payout" }
});
const BASE="https://casinodrop.com/tracker/";
const LICENSE="https://creativecommons.org/licenses/by/4.0/";
const CACHE="public, max-age=0, s-maxage=45, stale-while-revalidate=45";
function json(data,status=200,cache="no-store"){return new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":cache,"X-Content-Type-Options":"nosniff"}});}
function value(row,fields,name){const i=fields.indexOf(name);return i<0||!Array.isArray(row)||i>=row.length?null:row[i];}
function iso(v){const n=Number(v);if(!Number.isFinite(n)||n<=0)return null;return new Date(n>1e12?n:n*1000).toISOString();}
export async function onRequestGet({request}){
  const slug=new URL(request.url).searchParams.get("game")||"crazy-time";
  const game=GAMES[slug];
  if(!game)return json({status:"invalid_game",records:[]},400);
  try{
    const response=await fetch(BASE+game.feed,{headers:{Accept:"application/json"}});
    if(!response.ok)throw new Error("feed_unavailable");
    const feed=await response.json();
    if(!Array.isArray(feed.fields)||!Array.isArray(feed.rounds))throw new Error("invalid_feed");
    const now=Math.floor(Date.now()/1000),cutoff=now-86400;
    const records=feed.rounds.map(row=>{
      const at=Number(value(row,feed.fields,"settled_at"));
      const amount=Number(value(row,feed.fields,"top_win_amount"));
      const winners=Number(value(row,feed.fields,"winners"));
      if(!Number.isFinite(at)||at<cutoff||at>now+300||!Number.isFinite(amount)||amount<=0)return null;
      const outcome=value(row,feed.fields,game.outcome);
      return {round_id:String(at),finalized_at:iso(at),segment:outcome==null?null:String(outcome),multiplier:value(row,feed.fields,game.multiplier),total_amount:amount,total_winners:Number.isFinite(winners)?winners:null,currency:"EUR"};
    }).filter(Boolean).sort((a,b)=>b.total_amount-a.total_amount||b.round_id.localeCompare(a.round_id)).slice(0,10);
    return json({status:"ok",source:"CasinoDrop",source_url:game.sourcePage,feed_url:BASE+game.feed,license:"CC BY 4.0",license_url:LICENSE,game:{id:slug,name:game.name,provider:game.provider},window:"24h",currency:"EUR",records,updated_at:iso(feed.generated_at)||new Date().toISOString()},200,CACHE);
  }catch(error){
    return json({status:error.message==="invalid_feed"?"invalid_feed":"upstream_unavailable",source:"CasinoDrop",source_url:game.sourcePage,feed_url:BASE+game.feed,game:{id:slug,name:game.name,provider:game.provider},window:"24h",currency:"EUR",records:[],updated_at:null},502);
  }
}