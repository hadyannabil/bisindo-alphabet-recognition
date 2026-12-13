import examples from './demo.json'
import {useState,useEffect} from 'react'
import {features,loadForest} from './forest'

export type Sample=keyof typeof examples
export const samples=Object.keys(examples) as Sample[]
let model:Promise<ReturnType<typeof loadForest>>|undefined

export function useExample(active:boolean,key:Sample){
 const [forest,setForest]=useState<ReturnType<typeof loadForest>>()
 const [error,setError]=useState(false)
 useEffect(()=>{
   if(!active)return
   let ignore=false
   setError(false)
   model??=fetch('/forest.bin').then(r=>r.arrayBuffer()).then(loadForest)
   model.then(f=>{if(!ignore)setForest(()=>f)}).catch(()=>{model=undefined;if(!ignore)setError(true)})
   return ()=>{ignore=true}
 },[active,key])
 if(!forest || !active)return {error}
 const hands=examples[key].map(h=>h.map(([x,y,z])=>({x,y,z})))
 const vector=features(hands,key==='A'?640:230,key==='A'?427:230)
 return {guess:vector?forest(vector):undefined,error}
}

const paths=[[0,1,2,3,4],[0,5,6,7,8],[5,9,10,11,12],[9,13,14,15,16],[13,17,18,19,20],[17,0]]
export function Skeleton({letter,mirror=false}:{letter:Sample,mirror?:boolean}){
 const source=examples[letter]
 const all=source.flat()
 const xs=all.map(p=>p[0]),ys=all.map(p=>p[1])
 const x=Math.min(...xs),y=Math.min(...ys)
 const width=Math.max(...xs)-x,height=Math.max(...ys)-y
 const size=Math.max(width,height),r=size*.018
 const view=[x-size*.09,y-size*.09,width+size*.18,height+size*.18].join(' ')
 return <svg className={'skeleton'+(mirror?' mirror':'')} viewBox={view} role="img" aria-label={'Skema titik tangan '+letter}>
 {source.map((points,i)=><g key={i}>
 <polygon points={[0,1,5,9,13,17].map(k=>points[k].slice(0,2).join(',')).join(' ')} fill="#ffffff18"/>
 {paths.map((path,j)=><g key={j}>{[.11,.84].map((opacity,n)=><polyline key={n} points={path.map(k=>points[k].slice(0,2).join(',')).join(' ')} style={{strokeWidth:r*(n ? 0.67 : 4.1)}} strokeLinecap="round" strokeLinejoin="round" fill="none" stroke="white" opacity={opacity}/>)}</g>)}
 {points.map(([px,py],j)=><circle key={j} cx={px} cy={py} r={r*(j%4===0?1.35:.84)} fill="#fafafa" stroke="#151515" style={{strokeWidth:r*.29}}/>)}
 </g>)}
 </svg>
}
