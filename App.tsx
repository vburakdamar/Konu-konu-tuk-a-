import React, {useState} from 'react';
import {SafeAreaView,ScrollView,View,Text,Pressable,useColorScheme,StyleSheet} from 'react-native';
import {themes,ThemeId,Appearance} from './src/theme/tokens';
const names:Record<ThemeId,string>={calm:'Calm Growth',bright:'Bright Mind',focus:'Clear Focus',creative:'Creative Voice'};
export default function App(){
 const [step,setStep]=useState(0);
 const [theme,setTheme]=useState<ThemeId>('calm');
 const [appearance,setAppearance]=useState<Appearance>('system');
 const [goal,setGoal]=useState('Günlük konuşma');
 const [minutes,setMinutes]=useState(10);
 const [barrier,setBarrier]=useState('Hata yapmaktan çekiniyorum');
 const system=useColorScheme();
 const dark=appearance==='dark'||(appearance==='system'&&system==='dark');
 const t=themes[theme], bg=dark?t.dark:t.light, ink=dark?'#FFFFFF':t.ink;
 const choice=(label:string,selected:boolean,action:()=>void)=><Pressable key={label} accessibilityRole="button" accessibilityState={{selected}} onPress={action} style={[s.choice,{borderColor:selected?t.accent:dark?'#777777':'#AAAAAA',backgroundColor:selected?(dark?'#353535':'#FFFFFF'):'transparent'}]}><Text style={{color:ink,fontSize:16}}>{label}</Text></Pressable>;
 const heading=['Kendi sesine güven.','Seni ne durduruyor?','Nerede konuşmak istiyorsun?','Kendi rengini seç.','Her gün kendine zaman ayır.','Bugün konuşmaya başla.'][step];
 return <SafeAreaView style={{flex:1,backgroundColor:bg}}><ScrollView contentContainerStyle={s.page}>
 <Text style={{color:ink,fontSize:24,fontWeight:'800'}}>S  Saylo</Text>
 {step<5&&<View style={{flexDirection:'row',gap:6,marginVertical:24}}>{[0,1,2,3,4].map(i=><View key={i} style={{flex:1,height:5,borderRadius:4,backgroundColor:i<=step?t.accent:'#888888'}}/>)}</View>}
 <Text style={[s.heading,{color:ink}]}>{heading}</Text>
 {step===0&&<Text style={[s.body,{color:ink}]}>İngilizce konuşmak için kusursuz olman gerekmiyor. Bildiklerinle başlayalım.</Text>}
 {step===1&&['Hata yapmaktan çekiniyorum','Kelimeyi biliyorum ama hatırlayamıyorum','Cümle kurarken zorlanıyorum','Pratik fırsatım yok'].map(x=>choice(x,barrier===x,()=>setBarrier(x)))}
 {step===2&&['Günlük konuşma','İş hayatı','Seyahat','Sosyal hayat'].map(x=>choice(x,goal===x,()=>setGoal(x)))}
 {step===3&&<>{(Object.keys(themes) as ThemeId[]).map(x=>choice(names[x],theme===x,()=>setTheme(x)))}{(['light','dark','system'] as Appearance[]).map((x,i)=>choice(['Açık','Koyu','Sistem'][i],appearance===x,()=>setAppearance(x)))}</>}
 {step===4&&[5,10,15,20,30].map(x=>choice(x+' dakika',minutes===x,()=>setMinutes(x)))}
 {step===5&&<><Text style={[s.body,{color:ink}]}>{goal} · {minutes} dakika</Text><View style={[s.choice,{borderColor:t.accent}]}><Text style={{color:ink,fontSize:16}}>Günün cümlesi</Text><Text style={{color:ink,fontSize:26,fontWeight:'700',marginVertical:12}}>I can speak English.</Text><Text style={{color:ink}}>İngilizce konuşabilirim.</Text><Text style={{color:ink,marginTop:12}}>Bu cümleyi sesli söylemeyi dene.</Text></View>{choice('Tercihlerimi değiştir',false,()=>setStep(3))}</>}
 {step<5&&<Pressable accessibilityRole="button" style={[s.button,{backgroundColor:t.primary}]} onPress={()=>setStep(v=>v+1)}><Text style={{color:'white',fontWeight:'700',fontSize:17}}>{step===0?'Başlayalım':step===4?'Saylo’ya başla':'Devam et'}</Text></Pressable>}
 {step>0&&step<5&&<Pressable accessibilityRole="button" onPress={()=>setStep(v=>v-1)} style={{padding:16,alignItems:'center'}}><Text style={{color:ink}}>Geri</Text></Pressable>}
 </ScrollView></SafeAreaView>
}
const s=StyleSheet.create({page:{padding:24,paddingTop:48,gap:14},heading:{fontSize:34,fontWeight:'800',marginVertical:12},body:{fontSize:18,lineHeight:27,marginBottom:16},choice:{padding:18,borderWidth:2,borderRadius:16},button:{padding:18,borderRadius:14,alignItems:'center',marginTop:20}});
