import React,{useState} from 'react';
import {View,Text,Pressable,ScrollView,StyleSheet} from 'react-native';
import {themes,ThemeId} from '../theme/tokens';
import VerbAtlas from './VerbAtlas';
type Tab='home'|'atlas'|'speak'|'journey';
type Props={theme:ThemeId;dark:boolean;goal:string;minutes:number;onSettings:()=>void};
export default function Home({theme,dark,goal,minutes,onSettings}:Props){
 const [tab,setTab]=useState<Tab>('home');
 const [practised,setPractised]=useState(false);
 const [module,setModule]=useState<string|null>(null);
 const t=themes[theme],ink=dark?'#FFFFFF':t.ink,panel=dark?'#FFFFFF12':'#FFFFFF',accent=dark?t.accent:t.primary;
 const tabs:{id:Tab;label:string;symbol:string}[]=[{id:'home',label:'Bugün',symbol:'⌂'},{id:'atlas',label:'Keşfet',symbol:'▤'},{id:'speak',label:'Konuş',symbol:'◉'},{id:'journey',label:'Yolculuğum',symbol:'↗'}];
 const navigate=(next:Tab)=>{setModule(null);setTab(next)};
 const txt=(value:string,size=16,bold=false,color=ink)=><Text style={{color,fontSize:size,fontWeight:bold?'700':'400',lineHeight:size*1.3}}>{value}</Text>;
 const tile=(title:string,description:string,action:()=>void)=><Pressable key={title} accessibilityRole="button" onPress={action} style={[s.tile,{backgroundColor:panel}]}><View style={{flex:1,gap:5}}>{txt(title,17,true)}{txt(description,13)}</View>{txt('›',24,true,accent)}</Pressable>;
 const action=(label:string,onPress:()=>void)=><Pressable accessibilityRole="button" style={[s.action,{backgroundColor:t.primary}]} onPress={onPress}>{txt(label,16,true,'#FFFFFF')}</Pressable>;
 return <View style={{flex:1}}>
 <ScrollView contentContainerStyle={s.page}>
 <View style={s.row}>{txt('saylo.',28,true,accent)}<Pressable accessibilityRole="button" accessibilityLabel="Tercihler" onPress={onSettings} style={[s.settings,{backgroundColor:panel}]}>{txt('⚙',22)}</Pressable></View>
 {tab==='home'&&<>
 {txt('Bugün senin günün.',30,true)}
 {txt(goal+' · '+minutes+' dakika',14)}
 <View style={[s.hero,{backgroundColor:t.primary}]}>{txt('GÜNÜN CÜMLESİ',12,true,'#FFFFFF')}{txt('One step at a time.',28,true,'#FFFFFF')}{txt('Her seferinde bir adım.',16,false,'#FFFFFF')}<Pressable accessibilityRole="button" onPress={()=>navigate('speak')} style={[s.action,{backgroundColor:t.accent}]}>{txt('Sesli söylemeyi dene',15,true,'#203A35')}</Pressable></View>
 {txt('Öğrenmeye başla',22,true)}
 {tile('Fiil Atlası','Fiilleri ve birlikte kullanıldıkları kelimeleri keşfet.',()=>{navigate('atlas');setModule('Fiil Atlası')})}
 {tile('Kalıp Atlası','Hazır ifadelerle kendi cümleni kur.',()=>{navigate('atlas');setModule('Kalıp Atlası')})}
 {tile('Konuşma Stüdyosu','Kendi hızında, baskı olmadan pratik yap.',()=>navigate('speak'))}
 </>}
 {tab==='atlas'&&<>
 {txt(module??'Keşfet',30,true)}
 {module?<>{module==='Fiil Atlası'?<VerbAtlas theme={theme} dark={dark}/>:txt('Bu modülün eğitim içeriği henüz eklenmedi.',16)}{action('Tüm modüller',()=>setModule(null))}</>:<>
 {txt('Kelimeleri tek başına değil, cümle içinde öğren.')}
 {['Fiil Atlası','Kalıp Atlası','Kök Atlası','Bağlamda Dil Bilgisi','İletişim Kalıpları'].map((x,i)=>tile(x,['Fiil çekimleri ve kelime birliktelikleri','Günlük konuşma ifadeleri','Kelime aileleri','Cümle içinde gramer','Konuşmayı sürdürme yolları'][i],()=>setModule(x)))}
 </>}
 </>}
 {tab==='speak'&&<>
 {txt('Konuşma Stüdyosu',30,true)}
 {txt('Kusursuz olmak zorunda değilsin. Hazır olduğunda sesli söyle.')}
 <View style={[s.hero,{backgroundColor:t.primary}]}>{txt('I can speak English.',28,true,'#FFFFFF')}{txt('İngilizce konuşabilirim.',16,false,'#FFFFFF')}{txt('Ses kaydı alınmıyor. Bu, kendi kendine konuşma alıştırmasıdır.',13,false,'#FFFFFF')}</View>
 {action(practised?'Tekrar söyledim':'Sesli söyledim',()=>setPractised(true))}
 {practised&&txt('Güzel! Bugün kendine bir konuşma fırsatı verdin.',17,true,accent)}
 </>}
 {tab==='journey'&&<>
 {txt('Yolculuğum',30,true)}
 {txt('Kendini başkalarıyla değil, kendi gelişiminle değerlendir.')}
 <View style={[s.tile,{backgroundColor:panel}]}><View style={{gap:6}}>{txt('Bu oturumdaki pratik',15,true)}{txt(practised?'1 cümle':'Henüz pratik yapılmadı',24,true,accent)}{txt('Kendi beyanına göre. Kalıcı kayıt henüz etkin değil.',13)}</View></View>
 {tile('Günlük hedef',minutes+' dakika · '+goal,onSettings)}
 </>}
 </ScrollView>
 <View style={[s.nav,{backgroundColor:panel,borderColor:dark?'#FFFFFF22':'#00000012'}]}>{tabs.map(x=><Pressable key={x.id} accessibilityRole="tab" accessibilityState={{selected:tab===x.id}} onPress={()=>navigate(x.id)} style={s.navItem}>{txt(x.symbol,24,tab===x.id,tab===x.id?accent:ink)}{txt(x.label,11,tab===x.id,tab===x.id?accent:ink)}</Pressable>)}</View>
 </View>;
}
const s=StyleSheet.create({page:{padding:20,gap:16,paddingBottom:28},row:{flexDirection:'row',alignItems:'center',justifyContent:'space-between'},settings:{padding:10,borderRadius:14},hero:{padding:22,borderRadius:24,gap:14},action:{padding:15,borderRadius:14,alignItems:'center',marginTop:8},tile:{padding:18,borderRadius:18,flexDirection:'row',alignItems:'center',gap:10},nav:{flexDirection:'row',borderTopWidth:1,paddingVertical:10},navItem:{flex:1,alignItems:'center',justifyContent:'center',gap:4,minHeight:48}});
