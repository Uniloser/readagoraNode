import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import vm from 'node:vm';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';

const require=createRequire(import.meta.url);
const {transformSync}=require('next/dist/build/swc');
const file='../src/components/application/ui.tsx';
const code=transformSync(readFileSync(new URL(file,import.meta.url),'utf8'),{filename:file,jsc:{parser:{syntax:'typescript',tsx:true},transform:{react:{runtime:'automatic'}},target:'es2022'},module:{type:'commonjs',noInterop:true}}).code;
const exports={};
vm.runInNewContext(code,{exports,require:name=>name==='next/link'?{default:({children,...props})=>React.createElement('a',props,children)}:name==='./provider'?{useApplication:()=>({})}:name==='@/lib/story-html.js'?{sanitizeStoryHtml:()=>''}:require(name)});

test('checkbox field submits the supplied value instead of the browser default',()=>{
  const html=renderToStaticMarkup(React.createElement(exports.Field,{name:'content_warnings',label:'Graphic violence',type:'checkbox',checkboxValue:'graphic_violence'}));
  assert.match(html,/<input[^>]*type="checkbox"[^>]*name="content_warnings"[^>]*value="graphic_violence"/);
});
