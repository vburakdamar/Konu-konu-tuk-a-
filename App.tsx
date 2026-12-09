import React, {useState,useEffect} from 'react';
import {SafeAreaView,ScrollView,View,Text,Pressable,useColorScheme,StyleSheet} from 'react-native';
import {themes,ThemeId,Appearance} from './src/theme/tokens';
import Home from './src/screens/Home';
import {loadPreferences,savePreferences} from './src/db/database';
const names:Record<ThemeId,string>={calm:'Calm Growth',bright:'Bright Mind',focus:'Clear Focus',creative:'Creative Voice'};
export default function App(){
 const [step,setStep]=useState(0);
 const [theme,setTheme]=useState<ThemeId>('calm');
 const [appearance,setAppearance]=useState<Appearance>('system');
 const [goal,setGoal]=useState('Günlük konuşma');
 const [minutes,setMinutes]=useState(10);
 const [barrier,setBarrier]=useState('Hata yapmaktan çekiniyorum');
 const [ready,setReady]=useState(false);
 const [saving,setSaving]=useState(false);
 const [error,setError]=useState('');
 useEffect(()=>{let active=true;loadPreferences().then(p=>{if(active&&p){setTheme(p.theme);setAppearance(p.appearance);setGoal(p.goal);setMinutes(p.minutes);setBarrier(p.barrier);if(p.completed)setStep(5)}}).catch(()=>{if(active)setError('Yerel tercihler yüklenemedi.')}).finally(()=>{if(active)setReady(true)});return()=>{active=false}},[]);
 const advance=async()=>{if(step<4){setStep(v=>v+1);return}if(saving)return;setSaving(true);setError('');try{await savePreferences({theme,appearance,goal,minutes,barrier,completed:1});setStep(5)}catch{setError('Tercihler kaydedilemedi. Tekrar deneyebilirsin.')}finally{setSaving(false)}};
 const system=useColorScheme();
 const dark=appearance==='dark'||(appearance==='system'&&system==='dark');
 const t=themes[theme], bg=dark?t.dark:t.light, ink=dark?'#FFFFFF':t.ink;
 if(!ready)return <SafeAreaView style={{flex:1,backgroundColor:bg,justifyContent:'center',alignItems:'center'}}><Text style={{color:ink}}>Saylo açılıyor…</Text></SafeAreaView>;
 if(step===5)return <SafeAreaView style={{flex:1,backgroundColor:bg}}><Home theme={theme} dark={dark} goal={goal} minutes={minutes} onSettings={()=>setStep(3)}/></SafeAreaView>;
 const choice=(label:string,selected:boolean,action:()=>void)=><Pressable key={label} accessibilityRole="button" accessibilityState={{selected}} onPress={action} style={[s.choice,{borderColor:selected?t.accent:dark?'#777777':'#AAAAAA',backgroundColor:selected?(dark?'#353535':'#FFFFFF'):'transparent'}]}><Text style={{color:ink,fontSize:16}}>{label}</Text></Pressable>;
 const heading=['Kendi sesine güven.','Seni ne durduruyor?','Nerede konuşmak istiyorsun?','Kendi rengini seç.','Her gün kendine zaman ayır.','Bugün konuşmaya başla.'][step];
 return <SafeAreaView style={{flex:1,backgroundColor:bg}}><ScrollView contentContainerStyle={s.page}>
 <Text style={{color:ink,fontSize:24,fontWeight:'800'}}>S  Saylo</Text>
 {step<5&&<View style={{flexDirection:'row',gap:6,marginVertical:24}}>{[0,1,2,3,4].map(i=><View key={i} style={{flex:1,height:5,borderRadius:4,backgroundColor:i<=step?t.accent:'#888888'}}/>)}</View>}
 <Text style={[s.heading,{color:ink}]}>{heading}</Text>
 {step===0&&<Text style={[s.body,{color:ink}]}>İngilizce konuşmak için kusursuz olman gerekmiyor. Bildiklerinle başlayalım.</Text>}
 {step===1&&['Hata yapmaktan çekiniyorum','Kelimeyi biliyorum ama hatırlayamıyorum','Cümle kurarken zorlanıyorum','Pratik fırsatım yok'].map(x=>choice(x,barrier===x,()=>setBarrier(x)))}
 {step===2&&['Günlük konuşma','İş hayatı','Seyahat','Sosyal hayat'].map(x=>choice(x,goal===x,()=>setGoal(x)))}
 {step===3&&<>
 <Text style={{color:ink,fontSize:16,lineHeight:23}}>Sana iyi gelen atmosferi seç. İstediğin zaman değiştirebilirsin.</Text>
 <View style={{borderRadius:24,padding:20,backgroundColor:dark?'#FFFFFF12':'#FFFFFF',borderWidth:1,borderColor:t.accent}}>
 <Text style={{color:ink,fontSize:12,fontWeight:'700',letterSpacing:2}}>CANLI ÖN İZLEME</Text>
 <Text style={{color:ink,fontSize:23,fontWeight:'800',marginVertical:12}}>Bugün senin günün.</Text>
 <View style={{backgroundColor:t.primary,borderRadius:18,padding:18}}>
 <Text style={{color:'#FFFFFF',fontSize:13}}>Günün cümlesi</Text>
 <Text style={{color:'#FFFFFF',fontSize:24,fontWeight:'700',marginVertical:8}}>One step at a time.</Text>
 <Text style={{color:'#FFFFFF'}}>Her seferinde bir adım.</Text>
 <View style={{height:6,backgroundColor:'#FFFFFF40',borderRadius:4,marginTop:18}}><View style={{width:'65%',height:6,backgroundColor:t.accent,borderRadius:4}}/></View>
 </View></View>
 <View style={{flexDirection:'row',flexWrap:'wrap',gap:10}}>
 {(Object.keys(themes) as ThemeId[]).map(x=><Pressable key={x} accessibilityRole="button" accessibilityState={{selected:theme===x}} onPress={()=>setTheme(x)} style={{width:'48%',flexGrow:1,borderWidth:2,borderColor:theme===x?themes[x].primary:'#88888855',borderRadius:18,padding:12,backgroundColor:dark?'#FFFFFF10':'#FFFFFF'}}>
 <View style={{flexDirection:'row',gap:4,marginBottom:10}}>{[themes[x].primary,themes[x].accent,themes[x].light].map((c,i)=><View key={i} style={{flex:1,height:30,borderRadius:8,backgroundColor:c}}/>)}</View>
 <Text style={{color:ink,fontWeight:'700'}}>{names[x]} {theme===x?'✓':''}</Text>
 <Text style={{color:ink,fontSize:12,marginTop:4}}>{{calm:'Sakin ve doğal',bright:'Sıcak ve enerjik',focus:'Sade ve ferah',creative:'Özgür ve yaratıcı'}[x]}</Text>
 </Pressable>)}</View>
 <Text style={{color:ink,fontWeight:'700',marginTop:8}}>Görünüm</Text>
 <View style={{flexDirection:'row',gap:6}}>{(['light','dark','system'] as Appearance[]).map((x,i)=><Pressable key={x} accessibilityRole="button" accessibilityState={{selected:appearance===x}} onPress={()=>setAppearance(x)} style={{flex:1,paddingVertical:12,alignItems:'center',borderRadius:12,backgroundColor:appearance===x?t.primary:'transparent',borderWidth:1,borderColor:appearance===x?t.primary:'#88888855'}}><Text style={{color:appearance===x?'#FFFFFF':ink}}>{['Açık','Koyu','Sistem'][i]}</Text></Pressable>)}</View>
 </>}
 {step===4&&[5,10,15,20,30].map(x=>choice(x+' dakika',minutes===x,()=>setMinutes(x)))}
 {error?<Text style={{color:ink}}>{error}</Text>:null}
 {step<5&&<Pressable disabled={saving} accessibilityRole="button" style={[s.button,{backgroundColor:t.primary}]} onPress={()=>void advance()}><Text style={{color:'white',fontWeight:'700',fontSize:17}}>{step===0?'Başlayalım':step===4?'Saylo’ya başla':'Devam et'}</Text></Pressable>}
 {step>0&&step<5&&<Pressable accessibilityRole="button" onPress={()=>setStep(v=>v-1)} style={{padding:16,alignItems:'center'}}><Text style={{color:ink}}>Geri</Text></Pressable>}
 </ScrollView></SafeAreaView>
}
const s=StyleSheet.create({page:{padding:24,paddingTop:48,gap:14},heading:{fontSize:34,fontWeight:'800',marginVertical:12},body:{fontSize:18,lineHeight:27,marginBottom:16},choice:{padding:18,borderWidth:2,borderRadius:16},button:{padding:18,borderRadius:14,alignItems:'center',marginTop:20}});
