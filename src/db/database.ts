import * as SQLite from 'expo-sqlite';
import {ThemeId,Appearance} from '../theme/tokens';
import {verbs,Verb} from '../data/verbs';
export type Preferences={theme:ThemeId;appearance:Appearance;goal:string;minutes:number;barrier:string;completed:number};
let opening:Promise<SQLite.SQLiteDatabase>|undefined;
async function init(){
 const db=await SQLite.openDatabaseAsync('saylo.db');
 await db.execAsync(`PRAGMA journal_mode=WAL;
 CREATE TABLE IF NOT EXISTS user_preferences(id INTEGER PRIMARY KEY CHECK(id=1),theme TEXT NOT NULL,appearance TEXT NOT NULL,goal TEXT NOT NULL,minutes INTEGER NOT NULL,barrier TEXT NOT NULL,completed INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS atlas_verbs(v1 TEXT PRIMARY KEY,v2 TEXT NOT NULL,v3 TEXT NOT NULL,ing TEXT NOT NULL,third TEXT NOT NULL,meaning TEXT NOT NULL,phrase TEXT NOT NULL,phraseTr TEXT NOT NULL,example TEXT NOT NULL,exampleTr TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS atlas_progress(v1 TEXT PRIMARY KEY,stage INTEGER NOT NULL CHECK(stage BETWEEN 0 AND 3));`);
 await db.withTransactionAsync(async()=>{for(const v of verbs)await db.runAsync('INSERT OR IGNORE INTO atlas_verbs VALUES (?,?,?,?,?,?,?,?,?,?)',v.v1,v.v2,v.v3,v.ing,v.third,v.meaning,v.phrase,v.phraseTr,v.example,v.exampleTr)});
 return db;
}
export function database(){if(!opening)opening=init().catch(e=>{opening=undefined;throw e});return opening}
export async function loadPreferences(){return (await database()).getFirstAsync<Preferences>('SELECT theme,appearance,goal,minutes,barrier,completed FROM user_preferences WHERE id=1')}
export async function savePreferences(p:Preferences){await (await database()).runAsync('INSERT OR REPLACE INTO user_preferences VALUES (1,?,?,?,?,?,?)',p.theme,p.appearance,p.goal,p.minutes,p.barrier,p.completed)}
export async function loadVerbs(){return (await database()).getAllAsync<Verb>('SELECT * FROM atlas_verbs ORDER BY rowid')}
export async function loadProgress(){return (await database()).getAllAsync<{v1:string;stage:number}>('SELECT v1,stage FROM atlas_progress')}
export async function saveProgress(v1:string,stage:number){await (await database()).runAsync('INSERT OR REPLACE INTO atlas_progress VALUES (?,?)',v1,stage)}
