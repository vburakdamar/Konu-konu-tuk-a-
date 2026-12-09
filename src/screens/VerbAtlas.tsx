import React,{useEffect,useState} from 'react';
import {View,Text,TextInput,Pressable} from 'react-native';
import {themes,ThemeId} from '../theme/tokens';
import {Verb} from '../data/verbs';
import {collocations} from '../data/collocations';
import {loadVerbs,loadProgress,saveProgress} from '../db/database';
export default function VerbAtlas({theme,dark}:{theme:ThemeId;dark:boolean}){
 const [items,setItems]=useState<Verb[]>([]),[query,setQuery]=useState(''),[selected,setSelected]=useState<Verb|null>(null),[stages,setStages]=useState<Record<string,number>>({}),[error,setError]=useState(''),[busy,setBusy]=useState(false),[loading,setLoading]=useState(true);
 const t=themes[theme],ink=dark?'#FFFFFF':t.ink,panel=dark?'#FFFFFF12':'#FFFFFF',accent=dark?t.accent:t.primary;
 const labels=['Yeni','Tanıyorum','Kullanabiliyorum','Sesli kullandım'];
 useEffect(()=>{let active=true;Promise.all([loadVerbs(),loadProgress()]).then(([v,p])=>{if(active){setItems(v);setStages(Object.fromEntries(p.map(x=>[x.v1,x.stage])))}}).catch(()=>{if(active)setError('İçerik yüklenemedi. Uygulamayı yeniden açmayı dene.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
 const text=(v:string,size=16,bold=false,color=ink)=><Text style={{color,fontSize:size,fontWeight:bold?'700':'400'}}>{v}</Text>;
 const card={backgroundColor:panel,borderRadius:18,padding:16,gap:10};
 const button=(label:string,onPress:()=>void,active=false)=><Pressable key={label} accessibilityRole="button" disabled={busy} onPress={onPress} style={{padding:12,borderRadius:12,backgroundColor:active?t.primary:panel,borderWidth:1,borderColor:active?t.primary:accent}}>{text(label,15,true,active?'#FFFFFF':ink)}</Pressable>;
 const choose=async(stage:number)=>{if(!selected||busy)return;setBusy(true);setError('');try{await saveProgress(selected.v1,stage);setStages(old=>({...old,[selected.v1]:stage}))}catch{setError('İlerleme kaydedilemedi. Tekrar deneyebilirsin.')}finally{setBusy(false)}};
 return <View style={{gap:12}}>
 {error?text(error,14):null}
 {loading?text('Yükleniyor…'):null}
 {selected?<>{button('‹ Tüm fiiller',()=>setSelected(null))}
 <View style={card}>{text(selected.v1,34,true,accent)}{text(selected.meaning,18)}
 <View style={{flexDirection:'row',flexWrap:'wrap',gap:12}}>{[['V1',selected.v1],['V2',selected.v2],['V3',selected.v3],['V-ing',selected.ing],['V-s',selected.third]].map(([k,v])=><View key={k} style={{minWidth:'28%',gap:4}}>{text(k,12,true,accent)}{text(v,18,true)}</View>)}</View></View>
 <View style={card}>{text('Kullanım kalıbı',14,true,accent)}{text(selected.phrase,22,true)}{text(selected.phraseTr)}{text(selected.example,19,true)}{text(selected.exampleTr)}</View>
 {collocations.filter(x=>x.verb===selected.v1).map(x=><View key={x.id} style={card}>{text(x.english,21,true,accent)}{text(x.turkish)}{text(x.example,17,true)}{text(x.exampleTr,14)}</View>)}
  <View style={card}>{text('Şimdi kendi cümleni kur.',20,true)}{text('Bu fiili kullanarak kendin hakkında bir cümle söyle. Hazır olduğunda gelişim seviyeni seç.')}{labels.map((x,i)=>button(x,()=>void choose(i),(stages[selected.v1]??0)===i))}</View>
 </>:<>
 {text(items.length+' fiil · '+items.filter(v=>(stages[v.v1]??0)>=2).length+' aktif kullanım',14)}
 <TextInput accessibilityLabel="Fiil ara" value={query} onChangeText={setQuery} placeholder="İngilizce veya Türkçe ara" placeholderTextColor={dark?'#BBBBBB':'#666666'} style={{backgroundColor:panel,color:ink,padding:14,borderRadius:14,fontSize:16}}/>
 {items.filter(v=>(v.v1+' '+v.meaning).toLocaleLowerCase('tr-TR').includes(query.toLocaleLowerCase('tr-TR'))).map(v=><Pressable key={v.v1} accessibilityRole="button" onPress={()=>setSelected(v)} style={card}><View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}>{text(v.v1,23,true,accent)}{text(labels[stages[v.v1]??0],12)}</View>{text(v.meaning,15)}{text(v.v1+' · '+v.v2+' · '+v.v3,13)}</Pressable>)}
 </>}
 </View>
}
