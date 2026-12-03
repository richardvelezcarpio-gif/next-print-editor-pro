import {useState} from 'react';
import Studio from './editor/release/Studio.jsx';
import Home from './home/Home.jsx';
export default function App(){const [editing,setEditing]=useState(()=>new URLSearchParams(window.location.search).get('editor')==='1');return editing?<Studio/>:<Home onStart={()=>{const url=new URL(window.location.href);url.searchParams.set('editor','1');window.history.replaceState(null,'',url);setEditing(true)}}/>;}
