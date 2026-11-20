import{j as a,m as Wt,t as wn,A as vn}from"./index-BNRRmhC5.js";import{a as y,F as zt,an as yn,t as dt,ao as Sn,N as ht,L as xn,C as fe,H as Kt,ap as qt,aq as En,ar as _n,as as In,y as kn,l as Tn}from"./vendor-icons-Cj63bi_S.js";import"./vendor-charts-DsEUCGcC.js";import"./vendor-motion-BuCsX2zL.js";/**
 * @license
 * Copyright 2025 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Dn=()=>{};var Jt={};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Ss=function(s){const e=[];let t=0;for(let n=0;n<s.length;n++){let r=s.charCodeAt(n);r<128?e[t++]=r:r<2048?(e[t++]=r>>6|192,e[t++]=r&63|128):(r&64512)===55296&&n+1<s.length&&(s.charCodeAt(n+1)&64512)===56320?(r=65536+((r&1023)<<10)+(s.charCodeAt(++n)&1023),e[t++]=r>>18|240,e[t++]=r>>12&63|128,e[t++]=r>>6&63|128,e[t++]=r&63|128):(e[t++]=r>>12|224,e[t++]=r>>6&63|128,e[t++]=r&63|128)}return e},Pn=function(s){const e=[];let t=0,n=0;for(;t<s.length;){const r=s[t++];if(r<128)e[n++]=String.fromCharCode(r);else if(r>191&&r<224){const i=s[t++];e[n++]=String.fromCharCode((r&31)<<6|i&63)}else if(r>239&&r<365){const i=s[t++],o=s[t++],l=s[t++],c=((r&7)<<18|(i&63)<<12|(o&63)<<6|l&63)-65536;e[n++]=String.fromCharCode(55296+(c>>10)),e[n++]=String.fromCharCode(56320+(c&1023))}else{const i=s[t++],o=s[t++];e[n++]=String.fromCharCode((r&15)<<12|(i&63)<<6|o&63)}}return e.join("")},xs={byteToCharMap_:null,charToByteMap_:null,byteToCharMapWebSafe_:null,charToByteMapWebSafe_:null,ENCODED_VALS_BASE:"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",get ENCODED_VALS(){return this.ENCODED_VALS_BASE+"+/="},get ENCODED_VALS_WEBSAFE(){return this.ENCODED_VALS_BASE+"-_."},HAS_NATIVE_SUPPORT:typeof atob=="function",encodeByteArray(s,e){if(!Array.isArray(s))throw Error("encodeByteArray takes an array as a parameter");this.init_();const t=e?this.byteToCharMapWebSafe_:this.byteToCharMap_,n=[];for(let r=0;r<s.length;r+=3){const i=s[r],o=r+1<s.length,l=o?s[r+1]:0,c=r+2<s.length,d=c?s[r+2]:0,m=i>>2,g=(i&3)<<4|l>>4;let w=(l&15)<<2|d>>6,f=d&63;c||(f=64,o||(w=64)),n.push(t[m],t[g],t[w],t[f])}return n.join("")},encodeString(s,e){return this.HAS_NATIVE_SUPPORT&&!e?btoa(s):this.encodeByteArray(Ss(s),e)},decodeString(s,e){return this.HAS_NATIVE_SUPPORT&&!e?atob(s):Pn(this.decodeStringToByteArray(s,e))},decodeStringToByteArray(s,e){this.init_();const t=e?this.charToByteMapWebSafe_:this.charToByteMap_,n=[];for(let r=0;r<s.length;){const i=t[s.charAt(r++)],l=r<s.length?t[s.charAt(r)]:0;++r;const d=r<s.length?t[s.charAt(r)]:64;++r;const g=r<s.length?t[s.charAt(r)]:64;if(++r,i==null||l==null||d==null||g==null)throw new An;const w=i<<2|l>>4;if(n.push(w),d!==64){const f=l<<4&240|d>>2;if(n.push(f),g!==64){const b=d<<6&192|g;n.push(b)}}}return n},init_(){if(!this.byteToCharMap_){this.byteToCharMap_={},this.charToByteMap_={},this.byteToCharMapWebSafe_={},this.charToByteMapWebSafe_={};for(let s=0;s<this.ENCODED_VALS.length;s++)this.byteToCharMap_[s]=this.ENCODED_VALS.charAt(s),this.charToByteMap_[this.byteToCharMap_[s]]=s,this.byteToCharMapWebSafe_[s]=this.ENCODED_VALS_WEBSAFE.charAt(s),this.charToByteMapWebSafe_[this.byteToCharMapWebSafe_[s]]=s,s>=this.ENCODED_VALS_BASE.length&&(this.charToByteMap_[this.ENCODED_VALS_WEBSAFE.charAt(s)]=s,this.charToByteMapWebSafe_[this.ENCODED_VALS.charAt(s)]=s)}}};class An extends Error{constructor(){super(...arguments),this.name="DecodeBase64StringError"}}const Cn=function(s){const e=Ss(s);return xs.encodeByteArray(e,!0)},Es=function(s){return Cn(s).replace(/\./g,"")},_s=function(s){try{return xs.decodeString(s,!0)}catch(e){console.error("base64Decode failed: ",e)}return null};/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Vn(){if(typeof self<"u")return self;if(typeof window<"u")return window;if(typeof global<"u")return global;throw new Error("Unable to locate global object.")}/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Rn=()=>Vn().__FIREBASE_DEFAULTS__,On=()=>{if(typeof process>"u"||typeof Jt>"u")return;const s=Jt.__FIREBASE_DEFAULTS__;if(s)return JSON.parse(s)},Ln=()=>{if(typeof document>"u")return;let s;try{s=document.cookie.match(/__FIREBASE_DEFAULTS__=([^;]+)/)}catch{return}const e=s&&_s(s[1]);return e&&JSON.parse(e)},Tt=()=>{try{return Dn()||Rn()||On()||Ln()}catch(s){console.info(`Unable to get __FIREBASE_DEFAULTS__ due to: ${s}`);return}},Mn=s=>Tt()?.emulatorHosts?.[s],Is=()=>Tt()?.config,ks=s=>Tt()?.[`_${s}`];/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class jn{constructor(){this.reject=()=>{},this.resolve=()=>{},this.promise=new Promise((e,t)=>{this.resolve=e,this.reject=t})}wrapCallback(e){return(t,n)=>{t?this.reject(t):this.resolve(n),typeof e=="function"&&(this.promise.catch(()=>{}),e.length===1?e(t):e(t,n))}}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function x(){return typeof navigator<"u"&&typeof navigator.userAgent=="string"?navigator.userAgent:""}function Gn(){return typeof window<"u"&&!!(window.cordova||window.phonegap||window.PhoneGap)&&/ios|iphone|ipod|ipad|android|blackberry|iemobile/i.test(x())}function Un(){return typeof navigator<"u"&&navigator.userAgent==="Cloudflare-Workers"}function Bn(){const s=typeof chrome=="object"?chrome.runtime:typeof browser=="object"?browser.runtime:void 0;return typeof s=="object"&&s.id!==void 0}function $n(){return typeof navigator=="object"&&navigator.product==="ReactNative"}function Fn(){const s=x();return s.indexOf("MSIE ")>=0||s.indexOf("Trident/")>=0}function Hn(){try{return typeof indexedDB=="object"}catch{return!1}}function Wn(){return new Promise((s,e)=>{try{let t=!0;const n="validate-browser-context-for-indexeddb-analytics-module",r=self.indexedDB.open(n);r.onsuccess=()=>{r.result.close(),t||self.indexedDB.deleteDatabase(n),s(!0)},r.onupgradeneeded=()=>{t=!1},r.onerror=()=>{e(r.error?.message||"")}}catch(t){e(t)}})}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const zn="FirebaseError";class Z extends Error{constructor(e,t,n){super(t),this.code=e,this.customData=n,this.name=zn,Object.setPrototypeOf(this,Z.prototype),Error.captureStackTrace&&Error.captureStackTrace(this,Oe.prototype.create)}}class Oe{constructor(e,t,n){this.service=e,this.serviceName=t,this.errors=n}create(e,...t){const n=t[0]||{},r=`${this.service}/${e}`,i=this.errors[e],o=i?Kn(i,n):"Error",l=`${this.serviceName}: ${o} (${r}).`;return new Z(r,l,n)}}function Kn(s,e){try{let t=0,n="";for(;t<s.length;){const r=s.indexOf("{$",t);if(r===-1){n+=s.substring(t);break}const i=s.indexOf("}",r+2);if(i===-1){n+=s.substring(t);break}const o=s.substring(r+2,i),l=e[o];n+=s.substring(t,r)+(l!=null?String(l):`<${o}?>`),t=i+1}return n}catch{return s}}function qn(s){for(const e in s)if(Object.prototype.hasOwnProperty.call(s,e))return!1;return!0}function we(s,e){if(s===e)return!0;const t=Object.keys(s),n=Object.keys(e);for(const r of t){if(!n.includes(r))return!1;const i=s[r],o=e[r];if(Yt(i)&&Yt(o)){if(!we(i,o))return!1}else if(i!==o)return!1}for(const r of n)if(!t.includes(r))return!1;return!0}function Yt(s){return s!==null&&typeof s=="object"}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Le(s){const e=[];for(const[t,n]of Object.entries(s))Array.isArray(n)?n.forEach(r=>{e.push(encodeURIComponent(t)+"="+encodeURIComponent(r))}):e.push(encodeURIComponent(t)+"="+encodeURIComponent(n));return e.length?"&"+e.join("&"):""}function Jn(s,e){const t=new Yn(s,e);return t.subscribe.bind(t)}class Yn{constructor(e,t){this.observers=[],this.unsubscribes=[],this.observerCount=0,this.task=Promise.resolve(),this.finalized=!1,this.onNoObservers=t,this.task.then(()=>{e(this)}).catch(n=>{this.error(n)})}next(e){this.forEachObserver(t=>{t.next(e)})}error(e){this.forEachObserver(t=>{t.error(e)}),this.close(e)}complete(){this.forEachObserver(e=>{e.complete()}),this.close()}subscribe(e,t,n){let r;if(e===void 0&&t===void 0&&n===void 0)throw new Error("Missing Observer.");Xn(e,["next","error","complete"])?r=e:r={next:e,error:t,complete:n},r.next===void 0&&(r.next=pt),r.error===void 0&&(r.error=pt),r.complete===void 0&&(r.complete=pt);const i=this.unsubscribeOne.bind(this,this.observers.length);return this.finalized&&this.task.then(()=>{try{this.finalError?r.error(this.finalError):r.complete()}catch{}}),this.observers.push(r),i}unsubscribeOne(e){this.observers===void 0||this.observers[e]===void 0||(delete this.observers[e],this.observerCount-=1,this.observerCount===0&&this.onNoObservers!==void 0&&this.onNoObservers(this))}forEachObserver(e){if(!this.finalized)for(let t=0;t<this.observers.length;t++)this.sendOne(t,e)}sendOne(e,t){this.task.then(()=>{if(this.observers!==void 0&&this.observers[e]!==void 0)try{t(this.observers[e])}catch(n){typeof console<"u"&&console.error&&console.error(n)}})}close(e){this.finalized||(this.finalized=!0,e!==void 0&&(this.finalError=e),this.task.then(()=>{this.observers=void 0,this.onNoObservers=void 0}))}}function Xn(s,e){if(typeof s!="object"||s===null)return!1;for(const t of e)if(t in s&&typeof s[t]=="function")return!0;return!1}function pt(){}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function ee(s){return s&&s._delegate?s._delegate:s}/**
 * @license
 * Copyright 2025 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Dt(s){try{return(s.startsWith("http://")||s.startsWith("https://")?new URL(s).hostname:s).endsWith(".cloudworkstations.dev")}catch{return!1}}async function Qn(s){return(await fetch(s,{credentials:"include"})).ok}class ve{constructor(e,t,n){this.name=e,this.instanceFactory=t,this.type=n,this.multipleInstances=!1,this.serviceProps={},this.instantiationMode="LAZY",this.onInstanceCreated=null}setInstantiationMode(e){return this.instantiationMode=e,this}setMultipleInstances(e){return this.multipleInstances=e,this}setServiceProps(e){return this.serviceProps=e,this}setInstanceCreatedCallback(e){return this.onInstanceCreated=e,this}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const le="[DEFAULT]";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Zn{constructor(e,t){this.name=e,this.container=t,this.component=null,this.instances=new Map,this.instancesDeferred=new Map,this.instancesOptions=new Map,this.onInitCallbacks=new Map}get(e){const t=this.normalizeInstanceIdentifier(e);if(!this.instancesDeferred.has(t)){const n=new jn;if(this.instancesDeferred.set(t,n),this.isInitialized(t)||this.shouldAutoInitialize())try{const r=this.getOrInitializeService({instanceIdentifier:t});r&&n.resolve(r)}catch{}}return this.instancesDeferred.get(t).promise}getImmediate(e){const t=this.normalizeInstanceIdentifier(e?.identifier),n=e?.optional??!1;if(this.isInitialized(t)||this.shouldAutoInitialize())try{return this.getOrInitializeService({instanceIdentifier:t})}catch(r){if(n)return null;throw r}else{if(n)return null;throw Error(`Service ${this.name} is not available`)}}getComponent(){return this.component}setComponent(e){if(e.name!==this.name)throw Error(`Mismatching Component ${e.name} for Provider ${this.name}.`);if(this.component)throw Error(`Component for ${this.name} has already been provided`);if(this.component=e,!!this.shouldAutoInitialize()){if(tr(e))try{this.getOrInitializeService({instanceIdentifier:le})}catch{}for(const[t,n]of this.instancesDeferred.entries()){const r=this.normalizeInstanceIdentifier(t);try{const i=this.getOrInitializeService({instanceIdentifier:r});n.resolve(i)}catch{}}}}clearInstance(e=le){this.instancesDeferred.delete(e),this.instancesOptions.delete(e),this.instances.delete(e)}async delete(){const e=Array.from(this.instances.values());await Promise.all([...e.filter(t=>"INTERNAL"in t).map(t=>t.INTERNAL.delete()),...e.filter(t=>"_delete"in t).map(t=>t._delete())])}isComponentSet(){return this.component!=null}isInitialized(e=le){return this.instances.has(e)}getOptions(e=le){return this.instancesOptions.get(e)||{}}initialize(e={}){const{options:t={}}=e,n=this.normalizeInstanceIdentifier(e.instanceIdentifier);if(this.isInitialized(n))throw Error(`${this.name}(${n}) has already been initialized`);if(!this.isComponentSet())throw Error(`Component ${this.name} has not been registered yet`);const r=this.getOrInitializeService({instanceIdentifier:n,options:t});for(const[i,o]of this.instancesDeferred.entries()){const l=this.normalizeInstanceIdentifier(i);n===l&&o.resolve(r)}return r}onInit(e,t){const n=this.normalizeInstanceIdentifier(t),r=this.onInitCallbacks.get(n)??new Set;r.add(e),this.onInitCallbacks.set(n,r);const i=this.instances.get(n);return i&&e(i,n),()=>{r.delete(e)}}invokeOnInitCallbacks(e,t){const n=this.onInitCallbacks.get(t);if(n)for(const r of n)try{r(e,t)}catch{}}getOrInitializeService({instanceIdentifier:e,options:t={}}){let n=this.instances.get(e);if(!n&&this.component&&(n=this.component.instanceFactory(this.container,{instanceIdentifier:er(e),options:t}),this.instances.set(e,n),this.instancesOptions.set(e,t),this.invokeOnInitCallbacks(n,e),this.component.onInstanceCreated))try{this.component.onInstanceCreated(this.container,e,n)}catch{}return n||null}normalizeInstanceIdentifier(e=le){return this.component?this.component.multipleInstances?e:le:e}shouldAutoInitialize(){return!!this.component&&this.component.instantiationMode!=="EXPLICIT"}}function er(s){return s===le?void 0:s}function tr(s){return s.instantiationMode==="EAGER"}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class sr{constructor(e){this.name=e,this.providers=new Map}addComponent(e){const t=this.getProvider(e.name);if(t.isComponentSet())throw new Error(`Component ${e.name} has already been registered with ${this.name}`);t.setComponent(e)}addOrOverwriteComponent(e){this.getProvider(e.name).isComponentSet()&&this.providers.delete(e.name),this.addComponent(e)}getProvider(e){if(this.providers.has(e))return this.providers.get(e);const t=new Zn(e,this);return this.providers.set(e,t),t}getProviders(){return Array.from(this.providers.values())}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var v;(function(s){s[s.DEBUG=0]="DEBUG",s[s.VERBOSE=1]="VERBOSE",s[s.INFO=2]="INFO",s[s.WARN=3]="WARN",s[s.ERROR=4]="ERROR",s[s.SILENT=5]="SILENT"})(v||(v={}));const nr={debug:v.DEBUG,verbose:v.VERBOSE,info:v.INFO,warn:v.WARN,error:v.ERROR,silent:v.SILENT},rr=v.INFO,ir={[v.DEBUG]:"log",[v.VERBOSE]:"log",[v.INFO]:"info",[v.WARN]:"warn",[v.ERROR]:"error"},ar=(s,e,...t)=>{if(e<s.logLevel)return;const n=new Date().toISOString(),r=ir[e];if(r)console[r](`[${n}]  ${s.name}:`,...t);else throw new Error(`Attempted to log a message with an invalid logType (value: ${e})`)};class Ts{constructor(e){this.name=e,this._logLevel=rr,this._logHandler=ar,this._userLogHandler=null}get logLevel(){return this._logLevel}set logLevel(e){if(!(e in v))throw new TypeError(`Invalid value "${e}" assigned to \`logLevel\``);this._logLevel=e}setLogLevel(e){this._logLevel=typeof e=="string"?nr[e]:e}get logHandler(){return this._logHandler}set logHandler(e){if(typeof e!="function")throw new TypeError("Value assigned to `logHandler` must be a function");this._logHandler=e}get userLogHandler(){return this._userLogHandler}set userLogHandler(e){this._userLogHandler=e}debug(...e){this._userLogHandler&&this._userLogHandler(this,v.DEBUG,...e),this._logHandler(this,v.DEBUG,...e)}log(...e){this._userLogHandler&&this._userLogHandler(this,v.VERBOSE,...e),this._logHandler(this,v.VERBOSE,...e)}info(...e){this._userLogHandler&&this._userLogHandler(this,v.INFO,...e),this._logHandler(this,v.INFO,...e)}warn(...e){this._userLogHandler&&this._userLogHandler(this,v.WARN,...e),this._logHandler(this,v.WARN,...e)}error(...e){this._userLogHandler&&this._userLogHandler(this,v.ERROR,...e),this._logHandler(this,v.ERROR,...e)}}const or=(s,e)=>e.some(t=>s instanceof t);let Xt,Qt;function lr(){return Xt||(Xt=[IDBDatabase,IDBObjectStore,IDBIndex,IDBCursor,IDBTransaction])}function cr(){return Qt||(Qt=[IDBCursor.prototype.advance,IDBCursor.prototype.continue,IDBCursor.prototype.continuePrimaryKey])}const Ds=new WeakMap,vt=new WeakMap,Ps=new WeakMap,mt=new WeakMap,Pt=new WeakMap;function ur(s){const e=new Promise((t,n)=>{const r=()=>{s.removeEventListener("success",i),s.removeEventListener("error",o)},i=()=>{t(Q(s.result)),r()},o=()=>{n(s.error),r()};s.addEventListener("success",i),s.addEventListener("error",o)});return e.then(t=>{t instanceof IDBCursor&&Ds.set(t,s)}).catch(()=>{}),Pt.set(e,s),e}function dr(s){if(vt.has(s))return;const e=new Promise((t,n)=>{const r=()=>{s.removeEventListener("complete",i),s.removeEventListener("error",o),s.removeEventListener("abort",o)},i=()=>{t(),r()},o=()=>{n(s.error||new DOMException("AbortError","AbortError")),r()};s.addEventListener("complete",i),s.addEventListener("error",o),s.addEventListener("abort",o)});vt.set(s,e)}let yt={get(s,e,t){if(s instanceof IDBTransaction){if(e==="done")return vt.get(s);if(e==="objectStoreNames")return s.objectStoreNames||Ps.get(s);if(e==="store")return t.objectStoreNames[1]?void 0:t.objectStore(t.objectStoreNames[0])}return Q(s[e])},set(s,e,t){return s[e]=t,!0},has(s,e){return s instanceof IDBTransaction&&(e==="done"||e==="store")?!0:e in s}};function hr(s){yt=s(yt)}function pr(s){return s===IDBDatabase.prototype.transaction&&!("objectStoreNames"in IDBTransaction.prototype)?function(e,...t){const n=s.call(ft(this),e,...t);return Ps.set(n,e.sort?e.sort():[e]),Q(n)}:cr().includes(s)?function(...e){return s.apply(ft(this),e),Q(Ds.get(this))}:function(...e){return Q(s.apply(ft(this),e))}}function mr(s){return typeof s=="function"?pr(s):(s instanceof IDBTransaction&&dr(s),or(s,lr())?new Proxy(s,yt):s)}function Q(s){if(s instanceof IDBRequest)return ur(s);if(mt.has(s))return mt.get(s);const e=mr(s);return e!==s&&(mt.set(s,e),Pt.set(e,s)),e}const ft=s=>Pt.get(s);function fr(s,e,{blocked:t,upgrade:n,blocking:r,terminated:i}={}){const o=indexedDB.open(s,e),l=Q(o);return n&&o.addEventListener("upgradeneeded",c=>{n(Q(o.result),c.oldVersion,c.newVersion,Q(o.transaction),c)}),t&&o.addEventListener("blocked",c=>t(c.oldVersion,c.newVersion,c)),l.then(c=>{i&&c.addEventListener("close",()=>i()),r&&c.addEventListener("versionchange",d=>r(d.oldVersion,d.newVersion,d))}).catch(()=>{}),l}const gr=["get","getKey","getAll","getAllKeys","count"],br=["put","add","delete","clear"],gt=new Map;function Zt(s,e){if(!(s instanceof IDBDatabase&&!(e in s)&&typeof e=="string"))return;if(gt.get(e))return gt.get(e);const t=e.replace(/FromIndex$/,""),n=e!==t,r=br.includes(t);if(!(t in(n?IDBIndex:IDBObjectStore).prototype)||!(r||gr.includes(t)))return;const i=async function(o,...l){const c=this.transaction(o,r?"readwrite":"readonly");let d=c.store;return n&&(d=d.index(l.shift())),(await Promise.all([d[t](...l),r&&c.done]))[0]};return gt.set(e,i),i}hr(s=>({...s,get:(e,t,n)=>Zt(e,t)||s.get(e,t,n),has:(e,t)=>!!Zt(e,t)||s.has(e,t)}));/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Nr{constructor(e){this.container=e}getPlatformInfoString(){return this.container.getProviders().map(t=>{if(wr(t)){const n=t.getImmediate();return`${n.library}/${n.version}`}else return null}).filter(t=>t).join(" ")}}function wr(s){return s.getComponent()?.type==="VERSION"}const St="@firebase/app",es="0.16.2";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const W=new Ts("@firebase/app"),vr="@firebase/app-compat",yr="@firebase/analytics-compat",Sr="@firebase/analytics",xr="@firebase/app-check-compat",Er="@firebase/app-check",_r="@firebase/auth",Ir="@firebase/auth-compat",kr="@firebase/database",Tr="@firebase/data-connect",Dr="@firebase/database-compat",Pr="@firebase/functions",Ar="@firebase/functions-compat",Cr="@firebase/installations",Vr="@firebase/installations-compat",Rr="@firebase/messaging",Or="@firebase/messaging-compat",Lr="@firebase/performance",Mr="@firebase/performance-compat",jr="@firebase/remote-config",Gr="@firebase/remote-config-compat",Ur="@firebase/storage",Br="@firebase/storage-compat",$r="@firebase/firestore",Fr="@firebase/ai",Hr="@firebase/firestore-compat",Wr="firebase",zr="12.19.0";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const xt="[DEFAULT]",Kr={[St]:"fire-core",[vr]:"fire-core-compat",[Sr]:"fire-analytics",[yr]:"fire-analytics-compat",[Er]:"fire-app-check",[xr]:"fire-app-check-compat",[_r]:"fire-auth",[Ir]:"fire-auth-compat",[kr]:"fire-rtdb",[Tr]:"fire-data-connect",[Dr]:"fire-rtdb-compat",[Pr]:"fire-fn",[Ar]:"fire-fn-compat",[Cr]:"fire-iid",[Vr]:"fire-iid-compat",[Rr]:"fire-fcm",[Or]:"fire-fcm-compat",[Lr]:"fire-perf",[Mr]:"fire-perf-compat",[jr]:"fire-rc",[Gr]:"fire-rc-compat",[Ur]:"fire-gcs",[Br]:"fire-gcs-compat",[$r]:"fire-fst",[Hr]:"fire-fst-compat",[Fr]:"fire-vertex","fire-js":"fire-js",[Wr]:"fire-js-all"};/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Ae=new Map,qr=new Map,Et=new Map;function ts(s,e){try{s.container.addComponent(e)}catch(t){W.debug(`Component ${e.name} failed to register with FirebaseApp ${s.name}`,t)}}function Ce(s){const e=s.name;if(Et.has(e))return W.debug(`There were multiple attempts to register component ${e}.`),!1;Et.set(e,s);for(const t of Ae.values())ts(t,s);for(const t of qr.values())ts(t,s);return!0}function As(s,e){const t=s.container.getProvider("heartbeat").getImmediate({optional:!0});return t&&t.triggerHeartbeat(),s.container.getProvider(e)}function O(s){return s==null?!1:s.settings!==void 0}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Jr={"no-app":"No Firebase App '{$appName}' has been created - call initializeApp() first","bad-app-name":"Illegal App name: '{$appName}'","duplicate-app":"Firebase App named '{$appName}' already exists with different {$mismatchedParam}. Existing: '{$oldValue}'. New: '{$newValue}'.","app-deleted":"Firebase App named '{$appName}' already deleted","server-app-deleted":"Firebase Server App has been deleted","no-options":"Need to provide options, when not being deployed to hosting via source.","invalid-app-argument":"firebase.{$appName}() takes either no argument or a Firebase App instance.","invalid-log-argument":"First argument to `onLog` must be null or a function.","idb-open":"Error thrown when opening IndexedDB. Original error: {$originalErrorMessage}.","idb-get":"Error thrown when reading from IndexedDB. Original error: {$originalErrorMessage}.","idb-set":"Error thrown when writing to IndexedDB. Original error: {$originalErrorMessage}.","idb-delete":"Error thrown when deleting from IndexedDB. Original error: {$originalErrorMessage}.","finalization-registry-not-supported":"FirebaseServerApp deleteOnDeref field defined but the JS runtime does not support FinalizationRegistry.","invalid-server-app-environment":"FirebaseServerApp is not for use in browser environments."},$=new Oe("app","Firebase",Jr);/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Yr{constructor(e,t,n){this._isDeleted=!1,this._options={...e},this._config={...t},this._name=t.name,this._automaticDataCollectionEnabled=t.automaticDataCollectionEnabled,this._container=n,this.container.addComponent(new ve("app",()=>this,"PUBLIC"))}get automaticDataCollectionEnabled(){return this.checkDestroyed(),this._automaticDataCollectionEnabled}set automaticDataCollectionEnabled(e){this.checkDestroyed(),this._automaticDataCollectionEnabled=e}get name(){return this.checkDestroyed(),this._name}get options(){return this.checkDestroyed(),this._options}get config(){return this.checkDestroyed(),this._config}get container(){return this._container}get isDeleted(){return this._isDeleted}set isDeleted(e){this._isDeleted=e}checkDestroyed(){if(this.isDeleted)throw $.create("app-deleted",{appName:this._name})}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Me=zr;function Cs(s,e={}){let t=s;typeof e!="object"&&(e={name:e});const n={name:xt,automaticDataCollectionEnabled:!0,...e},r=n.name;if(typeof r!="string"||!r)throw $.create("bad-app-name",{appName:String(r)});if(t||(t=Is()),!t)throw $.create("no-options");const i=Ae.get(r);if(i)if(we(t,i.options)){if(we(n,i.config))return i;throw $.create("duplicate-app",{appName:r,mismatchedParam:"config",oldValue:JSON.stringify(i.config),newValue:JSON.stringify(n)})}else throw $.create("duplicate-app",{appName:r,mismatchedParam:"options",oldValue:JSON.stringify(i.options),newValue:JSON.stringify(t)});const o=new sr(r);for(const c of Et.values())o.addComponent(c);const l=new Yr(t,n,o);return Ae.set(r,l),l}function Vs(s=xt){const e=Ae.get(s);if(!e&&s===xt&&Is())return Cs();if(!e)throw $.create("no-app",{appName:s});return e}function Xr(){return Array.from(Ae.values())}function ge(s,e,t){let n=Kr[s]??s;t&&(n+=`-${t}`);const r=n.match(/\s|\//),i=e.match(/\s|\//);if(r||i){const o=[`Unable to register library "${n}" with version "${e}":`];r&&o.push(`library name "${n}" contains illegal characters (whitespace or "/")`),r&&i&&o.push("and"),i&&o.push(`version name "${e}" contains illegal characters (whitespace or "/")`),W.warn(o.join(" "));return}Ce(new ve(`${n}-version`,()=>({library:n,version:e}),"VERSION"))}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Qr="firebase-heartbeat-database",Zr=1,Ve="firebase-heartbeat-store";let bt=null;function Rs(){return bt||(bt=fr(Qr,Zr,{upgrade:(s,e)=>{switch(e){case 0:try{s.createObjectStore(Ve)}catch(t){console.warn(t)}}}}).catch(s=>{throw $.create("idb-open",{originalErrorMessage:s.message})})),bt}async function ei(s){try{const t=(await Rs()).transaction(Ve),n=await t.objectStore(Ve).get(Os(s));return await t.done,n}catch(e){if(e instanceof Z)W.warn(e.message);else{const t=$.create("idb-get",{originalErrorMessage:e?.message});W.warn(t.message)}}}async function ss(s,e){try{const n=(await Rs()).transaction(Ve,"readwrite");await n.objectStore(Ve).put(e,Os(s)),await n.done}catch(t){if(t instanceof Z)W.warn(t.message);else{const n=$.create("idb-set",{originalErrorMessage:t?.message});W.warn(n.message)}}}function Os(s){return`${s.name}!${s.options.appId}`}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const ti=1024,si=30;class ni{constructor(e){this.container=e,this._heartbeatsCache=null;const t=this.container.getProvider("app").getImmediate();this._storage=new ii(t),this._heartbeatsCachePromise=this._storage.read().then(n=>(this._heartbeatsCache=n,n))}async triggerHeartbeat(){try{const t=this.container.getProvider("platform-logger").getImmediate().getPlatformInfoString(),n=ns();if(this._heartbeatsCache?.heartbeats==null&&(this._heartbeatsCache=await this._heartbeatsCachePromise,this._heartbeatsCache?.heartbeats==null)||this._heartbeatsCache.lastSentHeartbeatDate===n||this._heartbeatsCache.heartbeats.some(r=>r.date===n))return;if(this._heartbeatsCache.heartbeats.push({date:n,agent:t}),this._heartbeatsCache.heartbeats.length>si){const r=ai(this._heartbeatsCache.heartbeats);this._heartbeatsCache.heartbeats.splice(r,1)}return this._storage.overwrite(this._heartbeatsCache)}catch(e){W.warn(e)}}async getHeartbeatsHeader(){try{if(this._heartbeatsCache===null&&await this._heartbeatsCachePromise,this._heartbeatsCache?.heartbeats==null||this._heartbeatsCache.heartbeats.length===0)return"";const e=ns(),{heartbeatsToSend:t,unsentEntries:n}=ri(this._heartbeatsCache.heartbeats),r=Es(JSON.stringify({version:2,heartbeats:t}));return this._heartbeatsCache.lastSentHeartbeatDate=e,n.length>0?(this._heartbeatsCache.heartbeats=n,await this._storage.overwrite(this._heartbeatsCache)):(this._heartbeatsCache.heartbeats=[],this._storage.overwrite(this._heartbeatsCache)),r}catch(e){return W.warn(e),""}}}function ns(){return new Date().toISOString().substring(0,10)}function ri(s,e=ti){const t=[];let n=s.slice();for(const r of s){const i=t.find(o=>o.agent===r.agent);if(i){if(i.dates.push(r.date),rs(t)>e){i.dates.pop();break}}else if(t.push({agent:r.agent,dates:[r.date]}),rs(t)>e){t.pop();break}n=n.slice(1)}return{heartbeatsToSend:t,unsentEntries:n}}class ii{constructor(e){this.app=e,this._canUseIndexedDBPromise=this.runIndexedDBEnvironmentCheck()}async runIndexedDBEnvironmentCheck(){return Hn()?Wn().then(()=>!0).catch(()=>!1):!1}async read(){if(await this._canUseIndexedDBPromise){const t=await ei(this.app);return t?.heartbeats?t:{heartbeats:[]}}else return{heartbeats:[]}}async overwrite(e){if(await this._canUseIndexedDBPromise){const n=await this.read();return ss(this.app,{lastSentHeartbeatDate:e.lastSentHeartbeatDate??n.lastSentHeartbeatDate,heartbeats:e.heartbeats})}else return}async add(e){if(await this._canUseIndexedDBPromise){const n=await this.read();return ss(this.app,{lastSentHeartbeatDate:e.lastSentHeartbeatDate??n.lastSentHeartbeatDate,heartbeats:[...n.heartbeats,...e.heartbeats]})}else return}}function rs(s){return Es(JSON.stringify({version:2,heartbeats:s})).length}function ai(s){if(s.length===0)return-1;let e=0,t=s[0].date;for(let n=1;n<s.length;n++)s[n].date<t&&(t=s[n].date,e=n);return e}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function oi(s){Ce(new ve("platform-logger",e=>new Nr(e),"PRIVATE")),Ce(new ve("heartbeat",e=>new ni(e),"PRIVATE")),ge(St,es,s),ge(St,es,"esm2020"),ge("fire-js","")}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */oi("");var li="firebase",ci="12.19.0";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */ge(li,ci,"app");function Ls(){return{"dependent-sdk-initialized-before-auth":"Another Firebase SDK was initialized and is trying to use Auth before Auth is initialized. Please be sure to call `initializeAuth` or `getAuth` before starting any other Firebase SDK."}}const ui=Ls,Ms=new Oe("auth","Firebase",Ls());/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Qe=new Ts("@firebase/auth");function Ke(s,...e){Qe.logLevel<=v.WARN&&Qe.warn(`Auth (${Me}): ${s}`,...e)}function qe(s,...e){Qe.logLevel<=v.ERROR&&Qe.error(`Auth (${Me}): ${s}`,...e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function j(s,...e){throw At(s,...e)}function C(s,...e){return At(s,...e)}function rt(s,e,t){const n={...ui(),[e]:t};return new Oe("auth","Firebase",n).create(e,{appName:s.name})}function ue(s){return rt(s,"operation-not-supported-in-this-environment","Operations that alter the current user are not supported in conjunction with FirebaseServerApp")}function di(s,e,t){const n=t;if(!(e instanceof n))throw n.name!==e.constructor.name&&j(s,"argument-error"),rt(s,"argument-error",`Type of ${e.constructor.name} does not match expected instance.Did you pass a reference from a different Auth SDK?`)}function At(s,...e){if(typeof s!="string"){const t=e[0],n=[...e.slice(1)];return n[0]&&(n[0].appName=s.name),s._errorFactory.create(t,...n)}return Ms.create(s,...e)}function p(s,e,...t){if(!s)throw At(e,...t)}function F(s){const e="INTERNAL ASSERTION FAILED: "+s;throw qe(e),new Error(e)}function z(s,e){s||F(e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function _t(){return typeof self<"u"&&self.location?.href||""}function hi(){return is()==="http:"||is()==="https:"}function is(){return typeof self<"u"&&self.location?.protocol||null}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function pi(){return typeof navigator<"u"&&navigator&&"onLine"in navigator&&typeof navigator.onLine=="boolean"&&(hi()||Bn()||"connection"in navigator)?navigator.onLine:!0}function mi(){if(typeof navigator>"u")return null;const s=navigator;return s.languages&&s.languages[0]||s.language||null}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class je{constructor(e,t){this.shortDelay=e,this.longDelay=t,z(t>e,"Short delay should be less than long delay!"),this.isMobile=Gn()||$n()}get(){return pi()?this.isMobile?this.longDelay:this.shortDelay:Math.min(5e3,this.shortDelay)}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Ct(s,e){z(s.emulator,"Emulator should always be set here");const{url:t}=s.emulator;return e?`${t}${e.startsWith("/")?e.slice(1):e}`:t}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class js{static initialize(e,t,n){this.fetchImpl=e,t&&(this.headersImpl=t),n&&(this.responseImpl=n)}static fetch(){if(this.fetchImpl)return this.fetchImpl;if(typeof self<"u"&&"fetch"in self)return self.fetch;if(typeof globalThis<"u"&&globalThis.fetch)return globalThis.fetch;if(typeof fetch<"u")return fetch;F("Could not find fetch implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}static headers(){if(this.headersImpl)return this.headersImpl;if(typeof self<"u"&&"Headers"in self)return self.Headers;if(typeof globalThis<"u"&&globalThis.Headers)return globalThis.Headers;if(typeof Headers<"u")return Headers;F("Could not find Headers implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}static response(){if(this.responseImpl)return this.responseImpl;if(typeof self<"u"&&"Response"in self)return self.Response;if(typeof globalThis<"u"&&globalThis.Response)return globalThis.Response;if(typeof Response<"u")return Response;F("Could not find Response implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const fi={CREDENTIAL_MISMATCH:"custom-token-mismatch",MISSING_CUSTOM_TOKEN:"internal-error",INVALID_IDENTIFIER:"invalid-email",MISSING_CONTINUE_URI:"internal-error",INVALID_PASSWORD:"wrong-password",MISSING_PASSWORD:"missing-password",INVALID_LOGIN_CREDENTIALS:"invalid-credential",EMAIL_EXISTS:"email-already-in-use",PASSWORD_LOGIN_DISABLED:"operation-not-allowed",INVALID_IDP_RESPONSE:"invalid-credential",INVALID_PENDING_TOKEN:"invalid-credential",FEDERATED_USER_ID_ALREADY_LINKED:"credential-already-in-use",MISSING_REQ_TYPE:"internal-error",EMAIL_NOT_FOUND:"user-not-found",RESET_PASSWORD_EXCEED_LIMIT:"too-many-requests",EXPIRED_OOB_CODE:"expired-action-code",INVALID_OOB_CODE:"invalid-action-code",MISSING_OOB_CODE:"internal-error",CREDENTIAL_TOO_OLD_LOGIN_AGAIN:"requires-recent-login",INVALID_ID_TOKEN:"invalid-user-token",TOKEN_EXPIRED:"user-token-expired",USER_NOT_FOUND:"user-token-expired",TOO_MANY_ATTEMPTS_TRY_LATER:"too-many-requests",PASSWORD_DOES_NOT_MEET_REQUIREMENTS:"password-does-not-meet-requirements",INVALID_CODE:"invalid-verification-code",INVALID_SESSION_INFO:"invalid-verification-id",INVALID_TEMPORARY_PROOF:"invalid-credential",MISSING_SESSION_INFO:"missing-verification-id",SESSION_EXPIRED:"code-expired",MISSING_ANDROID_PACKAGE_NAME:"missing-android-pkg-name",UNAUTHORIZED_DOMAIN:"unauthorized-continue-uri",INVALID_OAUTH_CLIENT_ID:"invalid-oauth-client-id",ADMIN_ONLY_OPERATION:"admin-restricted-operation",INVALID_MFA_PENDING_CREDENTIAL:"invalid-multi-factor-session",MFA_ENROLLMENT_NOT_FOUND:"multi-factor-info-not-found",MISSING_MFA_ENROLLMENT_ID:"missing-multi-factor-info",MISSING_MFA_PENDING_CREDENTIAL:"missing-multi-factor-session",SECOND_FACTOR_EXISTS:"second-factor-already-in-use",SECOND_FACTOR_LIMIT_EXCEEDED:"maximum-second-factor-count-exceeded",BLOCKING_FUNCTION_ERROR_RESPONSE:"internal-error",RECAPTCHA_NOT_ENABLED:"recaptcha-not-enabled",MISSING_RECAPTCHA_TOKEN:"missing-recaptcha-token",INVALID_RECAPTCHA_TOKEN:"invalid-recaptcha-token",INVALID_RECAPTCHA_ACTION:"invalid-recaptcha-action",MISSING_CLIENT_TYPE:"missing-client-type",MISSING_RECAPTCHA_VERSION:"missing-recaptcha-version",INVALID_RECAPTCHA_VERSION:"invalid-recaptcha-version",INVALID_REQ_TYPE:"invalid-req-type"};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const gi=["/v1/accounts:signInWithCustomToken","/v1/accounts:signInWithEmailLink","/v1/accounts:signInWithIdp","/v1/accounts:signInWithPassword","/v1/accounts:signInWithPhoneNumber","/v1/token"],bi=new je(3e4,6e4);function Vt(s,e){return s.tenantId&&!e.tenantId?{...e,tenantId:s.tenantId}:e}async function Se(s,e,t,n,r={}){return Gs(s,r,async()=>{let i={},o={};n&&(e==="GET"?o=n:i={body:JSON.stringify(n)});const l=Le({...o,key:s.config.apiKey}).slice(1),c=await s._getAdditionalHeaders();c["Content-Type"]="application/json",s.languageCode&&(c["X-Firebase-Locale"]=s.languageCode);const d={method:e,headers:c,...i};return Un()||(d.referrerPolicy="strict-origin-when-cross-origin"),s.emulatorConfig&&Dt(s.emulatorConfig.host)&&(d.credentials="include"),js.fetch()(await Us(s,s.config.apiHost,t,l),d)})}async function Gs(s,e,t){s._canInitEmulator=!1;const n={...fi,...e};try{const r=new wi(s),i=await Promise.race([t(),r.promise]);r.clearNetworkTimeout();const o=await i.json();if("needConfirmation"in o)throw ze(s,"account-exists-with-different-credential",o);if(i.ok&&!("errorMessage"in o))return o;{const l=i.ok?o.errorMessage:o.error.message,[c,d]=l.split(" : ");if(c==="FEDERATED_USER_ID_ALREADY_LINKED")throw ze(s,"credential-already-in-use",o);if(c==="EMAIL_EXISTS")throw ze(s,"email-already-in-use",o);if(c==="USER_DISABLED")throw ze(s,"user-disabled",o);const m=n[c]||c.toLowerCase().replace(/[_\s]+/g,"-");if(d)throw rt(s,m,d);j(s,m)}}catch(r){if(r instanceof Z)throw r;j(s,"network-request-failed",{message:String(r)})}}async function Ni(s,e,t,n,r={}){const i=await Se(s,e,t,n,r);return"mfaPendingCredential"in i&&j(s,"multi-factor-auth-required",{_serverResponse:i}),i}async function Us(s,e,t,n){const r=`${e}${t}?${n}`,i=s,o=i.config.emulator?Ct(s.config,r):`${s.config.apiScheme}://${r}`;return gi.includes(t)&&(await i._persistenceManagerAvailable,i._getPersistenceType()==="COOKIE")?i._getPersistence()._getFinalTarget(o).toString():o}class wi{clearNetworkTimeout(){clearTimeout(this.timer)}constructor(e){this.auth=e,this.timer=null,this.promise=new Promise((t,n)=>{this.timer=setTimeout(()=>n(C(this.auth,"network-request-failed")),bi.get())})}}function ze(s,e,t){const n={appName:s.name};t.email&&(n.email=t.email),t.phoneNumber&&(n.phoneNumber=t.phoneNumber);const r=C(s,e,n);return r.customData._tokenResponse=t,r}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function vi(s,e){return Se(s,"POST","/v1/accounts:delete",e)}async function Ze(s,e){return Se(s,"POST","/v1/accounts:lookup",e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Pe(s){if(s)try{const e=new Date(Number(s));if(!isNaN(e.getTime()))return e.toUTCString()}catch{}}async function yi(s,e=!1){const t=ee(s),n=await t.getIdToken(e),r=Rt(n);p(r&&r.exp&&r.auth_time&&r.iat,t.auth,"internal-error");const i=typeof r.firebase=="object"?r.firebase:void 0,o=i?.sign_in_provider;return{claims:r,token:n,authTime:Pe(Nt(r.auth_time)),issuedAtTime:Pe(Nt(r.iat)),expirationTime:Pe(Nt(r.exp)),signInProvider:o||null,signInSecondFactor:i?.sign_in_second_factor||null}}function Nt(s){return Number(s)*1e3}function Rt(s){const[e,t,n]=s.split(".");if(e===void 0||t===void 0||n===void 0)return qe("JWT malformed, contained fewer than 3 sections"),null;try{const r=_s(t);return r?JSON.parse(r):(qe("Failed to decode base64 JWT payload"),null)}catch(r){return qe("Caught error parsing JWT payload as JSON",r?.toString()),null}}function as(s){const e=Rt(s);return p(e,"internal-error"),p(typeof e.exp<"u","internal-error"),p(typeof e.iat<"u","internal-error"),Number(e.exp)-Number(e.iat)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Re(s,e,t=!1){if(t)return e;try{return await e}catch(n){throw n instanceof Z&&Si(n)&&s.auth.currentUser===s&&await s.auth.signOut(),n}}function Si({code:s}){return s==="auth/user-disabled"||s==="auth/user-token-expired"}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class xi{constructor(e){this.user=e,this.isRunning=!1,this.timerId=null,this.errorBackoff=3e4}_start(){this.isRunning||(this.isRunning=!0,this.schedule())}_stop(){this.isRunning&&(this.isRunning=!1,this.timerId!==null&&clearTimeout(this.timerId))}getInterval(e){if(e){const t=this.errorBackoff;return this.errorBackoff=Math.min(this.errorBackoff*2,96e4),t}else{this.errorBackoff=3e4;const n=(this.user.stsTokenManager.expirationTime??0)-Date.now()-3e5;return Math.max(0,n)}}schedule(e=!1){if(!this.isRunning)return;const t=this.getInterval(e);this.timerId=setTimeout(async()=>{await this.iteration()},t)}async iteration(){try{await this.user.getIdToken(!0)}catch(e){e?.code==="auth/network-request-failed"&&this.schedule(!0);return}this.schedule()}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class It{constructor(e,t){this.createdAt=e,this.lastLoginAt=t,this._initializeTime()}_initializeTime(){this.lastSignInTime=Pe(this.lastLoginAt),this.creationTime=Pe(this.createdAt)}_copy(e){this.createdAt=e.createdAt,this.lastLoginAt=e.lastLoginAt,this._initializeTime()}toJSON(){return{createdAt:this.createdAt,lastLoginAt:this.lastLoginAt}}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function et(s){const e=s.auth,t=await s.getIdToken(),n=await Re(s,Ze(e,{idToken:t}));p(n?.users.length,e,"internal-error");const r=n.users[0];s._notifyReloadListener(r);const i=r.providerUserInfo?.length?Bs(r.providerUserInfo):[],o=_i(s.providerData,i),l=s.isAnonymous,c=!(s.email&&r.passwordHash)&&!o?.length,d=l?c:!1,m={uid:r.localId,displayName:r.displayName||null,photoURL:r.photoUrl||null,email:r.email||null,emailVerified:r.emailVerified||!1,phoneNumber:r.phoneNumber||null,tenantId:r.tenantId||null,providerData:o,metadata:new It(r.createdAt,r.lastLoginAt),isAnonymous:d};Object.assign(s,m)}async function Ei(s){const e=ee(s);await et(e),await e.auth._persistUserIfCurrent(e),e.auth._notifyListenersIfCurrent(e)}function _i(s,e){return[...s.filter(n=>!e.some(r=>r.providerId===n.providerId)),...e]}function Bs(s){return s.map(({providerId:e,...t})=>({providerId:e,uid:t.rawId||"",displayName:t.displayName||null,email:t.email||null,phoneNumber:t.phoneNumber||null,photoURL:t.photoUrl||null}))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Ii(s,e){const t=await Gs(s,{},async()=>{const n=Le({grant_type:"refresh_token",refresh_token:e}).slice(1),{tokenApiHost:r,apiKey:i}=s.config,o=await Us(s,r,"/v1/token",`key=${i}`),l=await s._getAdditionalHeaders();l["Content-Type"]="application/x-www-form-urlencoded";const c={method:"POST",headers:l,body:n};return s.emulatorConfig&&Dt(s.emulatorConfig.host)&&(c.credentials="include"),js.fetch()(o,c)});return{accessToken:t.access_token,expiresIn:t.expires_in,refreshToken:t.refresh_token}}async function ki(s,e){return Se(s,"POST","/v2/accounts:revokeToken",Vt(s,e))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class be{constructor(){this.refreshToken=null,this.accessToken=null,this.expirationTime=null}get isExpired(){return!this.expirationTime||Date.now()>this.expirationTime-3e4}updateFromServerResponse(e){p(e.idToken,"internal-error"),p(typeof e.idToken<"u","internal-error"),p(typeof e.refreshToken<"u","internal-error");const t="expiresIn"in e&&typeof e.expiresIn<"u"?Number(e.expiresIn):as(e.idToken);this.updateTokensAndExpiration(e.idToken,e.refreshToken,t)}updateFromIdToken(e){p(e.length!==0,"internal-error");const t=as(e);this.updateTokensAndExpiration(e,null,t)}async getToken(e,t=!1){return!t&&this.accessToken&&!this.isExpired?this.accessToken:(p(this.refreshToken,e,"user-token-expired"),this.refreshToken?(await this.refresh(e,this.refreshToken),this.accessToken):null)}clearRefreshToken(){this.refreshToken=null}async refresh(e,t){const{accessToken:n,refreshToken:r,expiresIn:i}=await Ii(e,t);this.updateTokensAndExpiration(n,r,Number(i))}updateTokensAndExpiration(e,t,n){this.refreshToken=t||null,this.accessToken=e||null,this.expirationTime=Date.now()+n*1e3}static fromJSON(e,t){const{refreshToken:n,accessToken:r,expirationTime:i}=t,o=new be;return n&&(p(typeof n=="string","internal-error",{appName:e}),o.refreshToken=n),r&&(p(typeof r=="string","internal-error",{appName:e}),o.accessToken=r),i&&(p(typeof i=="number","internal-error",{appName:e}),o.expirationTime=i),o}toJSON(){return{refreshToken:this.refreshToken,accessToken:this.accessToken,expirationTime:this.expirationTime}}_assign(e){this.accessToken=e.accessToken,this.refreshToken=e.refreshToken,this.expirationTime=e.expirationTime}_clone(){return Object.assign(new be,this.toJSON())}_performRefresh(){return F("not implemented")}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function q(s,e){p(typeof s=="string"||typeof s>"u","internal-error",{appName:e})}class A{constructor({uid:e,auth:t,stsTokenManager:n,...r}){this.providerId="firebase",this.proactiveRefresh=new xi(this),this.reloadUserInfo=null,this.reloadListener=null,this.uid=e,this.auth=t,this.stsTokenManager=n,this.accessToken=n.accessToken,this.displayName=r.displayName||null,this.email=r.email||null,this.emailVerified=r.emailVerified||!1,this.phoneNumber=r.phoneNumber||null,this.photoURL=r.photoURL||null,this.isAnonymous=r.isAnonymous||!1,this.tenantId=r.tenantId||null,this.providerData=r.providerData?[...r.providerData]:[],this.metadata=new It(r.createdAt||void 0,r.lastLoginAt||void 0)}async getIdToken(e){const t=await Re(this,this.stsTokenManager.getToken(this.auth,e));return p(t,this.auth,"internal-error"),this.accessToken!==t&&(this.accessToken=t,await this.auth._persistUserIfCurrent(this),this.auth._notifyListenersIfCurrent(this)),t}getIdTokenResult(e){return yi(this,e)}reload(){return Ei(this)}_assign(e){this!==e&&(p(this.uid===e.uid,this.auth,"internal-error"),this.displayName=e.displayName,this.photoURL=e.photoURL,this.email=e.email,this.emailVerified=e.emailVerified,this.phoneNumber=e.phoneNumber,this.isAnonymous=e.isAnonymous,this.tenantId=e.tenantId,this.providerData=e.providerData.map(t=>({...t})),this.metadata._copy(e.metadata),this.stsTokenManager._assign(e.stsTokenManager))}_clone(e){const t=new A({...this,auth:e,stsTokenManager:this.stsTokenManager._clone()});return t.metadata._copy(this.metadata),t}_onReload(e){p(!this.reloadListener,this.auth,"internal-error"),this.reloadListener=e,this.reloadUserInfo&&(this._notifyReloadListener(this.reloadUserInfo),this.reloadUserInfo=null)}_notifyReloadListener(e){this.reloadListener?this.reloadListener(e):this.reloadUserInfo=e}_startProactiveRefresh(){this.proactiveRefresh._start()}_stopProactiveRefresh(){this.proactiveRefresh._stop()}async _updateTokensIfNecessary(e,t=!1){let n=!1;e.idToken&&e.idToken!==this.stsTokenManager.accessToken&&(this.stsTokenManager.updateFromServerResponse(e),n=!0),t&&await et(this),await this.auth._persistUserIfCurrent(this),n&&this.auth._notifyListenersIfCurrent(this)}async delete(){if(O(this.auth.app))return Promise.reject(ue(this.auth));const e=await this.getIdToken();return await Re(this,vi(this.auth,{idToken:e})),this.stsTokenManager.clearRefreshToken(),this.auth.signOut()}toJSON(){return{uid:this.uid,email:this.email||void 0,emailVerified:this.emailVerified,displayName:this.displayName||void 0,isAnonymous:this.isAnonymous,photoURL:this.photoURL||void 0,phoneNumber:this.phoneNumber||void 0,tenantId:this.tenantId||void 0,providerData:this.providerData.map(e=>({...e})),stsTokenManager:this.stsTokenManager.toJSON(),_redirectEventId:this._redirectEventId,...this.metadata.toJSON(),apiKey:this.auth.config.apiKey,appName:this.auth.name}}get refreshToken(){return this.stsTokenManager.refreshToken||""}static _fromJSON(e,t){const n=t.displayName??void 0,r=t.email??void 0,i=t.phoneNumber??void 0,o=t.photoURL??void 0,l=t.tenantId??void 0,c=t._redirectEventId??void 0,d=t.createdAt??void 0,m=t.lastLoginAt??void 0,{uid:g,emailVerified:w,isAnonymous:f,providerData:b,stsTokenManager:I}=t;p(g&&I,e,"internal-error");const V=be.fromJSON(this.name,I);p(typeof g=="string",e,"internal-error"),q(n,e.name),q(r,e.name),p(typeof w=="boolean",e,"internal-error"),p(typeof f=="boolean",e,"internal-error"),q(i,e.name),q(o,e.name),q(l,e.name),q(c,e.name),q(d,e.name),q(m,e.name);const E=new A({uid:g,auth:e,email:r,emailVerified:w,displayName:n,isAnonymous:f,photoURL:o,phoneNumber:i,tenantId:l,stsTokenManager:V,createdAt:d,lastLoginAt:m});return b&&Array.isArray(b)&&(E.providerData=b.map(G=>({...G}))),c&&(E._redirectEventId=c),E}static async _fromIdTokenResponse(e,t,n=!1){const r=new be;r.updateFromServerResponse(t);const i=new A({uid:t.localId,auth:e,stsTokenManager:r,isAnonymous:n});return await et(i),i}static async _fromGetAccountInfoResponse(e,t,n){const r=t.users[0];p(r.localId!==void 0,"internal-error");const i=r.providerUserInfo!==void 0?Bs(r.providerUserInfo):[],o=!(r.email&&r.passwordHash)&&!i?.length,l=new be;l.updateFromIdToken(n);const c=new A({uid:r.localId,auth:e,stsTokenManager:l,isAnonymous:o}),d={uid:r.localId,displayName:r.displayName||null,photoURL:r.photoUrl||null,email:r.email||null,emailVerified:r.emailVerified||!1,phoneNumber:r.phoneNumber||null,tenantId:r.tenantId||null,providerData:i,metadata:new It(r.createdAt,r.lastLoginAt),isAnonymous:!(r.email&&r.passwordHash)&&!i?.length};return Object.assign(c,d),c}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const os=new Map;function H(s){z(s instanceof Function,"Expected a class definition");let e=os.get(s);return e?(z(e instanceof s,"Instance stored in cache mismatched with class"),e):(e=new s,os.set(s,e),e)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class $s{constructor(){this.type="NONE",this.storage={}}async _isAvailable(){return!0}async _set(e,t){this.storage[e]=t}async _get(e){const t=this.storage[e];return t===void 0?null:t}async _remove(e){delete this.storage[e]}_addListener(e,t){}_removeListener(e,t){}}$s.type="NONE";const ls=$s;/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Je(s,e,t){return`firebase:${s}:${e}:${t}`}class de{constructor(e,t,n){this.persistence=e,this.auth=t,this.userKey=n;const{config:r,name:i}=this.auth;this.fullUserKey=Je(this.userKey,r.apiKey,i),this.fullPersistenceKey=Je("persistence",r.apiKey,i),this.boundEventHandler=t._onStorageEvent.bind(t);try{this.persistence._addListener(this.fullUserKey,this.boundEventHandler)}catch{}}setCurrentUser(e){return this.persistence._set(this.fullUserKey,e.toJSON())}async getCurrentUser(){const e=await this.persistence._get(this.fullUserKey);if(!e)return null;if(typeof e=="string"){const t=await Ze(this.auth,{idToken:e}).catch(()=>{});return t?A._fromGetAccountInfoResponse(this.auth,t,e):null}return A._fromJSON(this.auth,e)}removeCurrentUser(){return this.persistence._remove(this.fullUserKey)}savePersistenceForRedirect(){return this.persistence._set(this.fullPersistenceKey,this.persistence.type)}async setPersistence(e){if(this.persistence===e)return;const t=await this.getCurrentUser();if(await this.removeCurrentUser(),this.persistence=e,t)return this.setCurrentUser(t)}delete(){try{this.persistence._removeListener(this.fullUserKey,this.boundEventHandler)}catch{}}static async create(e,t,n="authUser"){if(!t.length)return new de(H(ls),e,n);const r=(await Promise.all(t.map(async d=>{try{if(await d._isAvailable())return d}catch{return}}))).filter(d=>d);let i=r[0]||H(ls);const o=Je(n,e.config.apiKey,e.name);let l=null;for(const d of t)try{const m=await d._get(o);if(m){let g;if(typeof m=="string"){const w=await Ze(e,{idToken:m}).catch(()=>{});if(!w)break;g=await A._fromGetAccountInfoResponse(e,w,m)}else g=A._fromJSON(e,m);d!==i&&(l=g),i=d;break}}catch{}const c=r.filter(d=>d._shouldAllowMigration);return!i._shouldAllowMigration||!c.length?new de(i,e,n):(i=c[0],l&&await i._set(o,l.toJSON()),await Promise.all(t.map(async d=>{if(d!==i)try{await d._remove(o)}catch{}})),new de(i,e,n))}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function cs(s){const e=s.toLowerCase();if(e.includes("opera/")||e.includes("opr/")||e.includes("opios/"))return"Opera";if(zs(e))return"IEMobile";if(e.includes("msie")||e.includes("trident/"))return"IE";if(e.includes("edge/"))return"Edge";if(Fs(e))return"Firefox";if(e.includes("silk/"))return"Silk";if(qs(e))return"Blackberry";if(Js(e))return"Webos";if(Hs(e))return"Safari";if((e.includes("chrome/")||Ws(e))&&!e.includes("edge/"))return"Chrome";if(Ks(e))return"Android";{const t=/([a-zA-Z\d\.]+)\/[a-zA-Z\d\.]*$/,n=s.match(t);if(n?.length===2)return n[1]}return"Other"}function Fs(s=x()){return/firefox\//i.test(s)}function Hs(s=x()){const e=s.toLowerCase();return e.includes("safari/")&&!e.includes("chrome/")&&!e.includes("crios/")&&!e.includes("android")}function Ws(s=x()){return/crios\//i.test(s)}function zs(s=x()){return/iemobile/i.test(s)}function Ks(s=x()){return/android/i.test(s)}function qs(s=x()){return/blackberry/i.test(s)}function Js(s=x()){return/webos/i.test(s)}function Ot(s=x()){return/iphone|ipad|ipod/i.test(s)||/macintosh/i.test(s)&&/mobile/i.test(s)}function Ti(s=x()){return Ot(s)&&!!window.navigator?.standalone}function Di(){return Fn()&&document.documentMode===10}function Ys(s=x()){return Ot(s)||Ks(s)||Js(s)||qs(s)||/windows phone/i.test(s)||zs(s)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Xs(s,e=[]){let t;switch(s){case"Browser":t=cs(x());break;case"Worker":t=`${cs(x())}-${s}`;break;default:t=s}const n=e.length?e.join(","):"FirebaseCore-web";return`${t}/JsCore/${Me}/${n}`}/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Pi{constructor(e){this.auth=e,this.queue=[]}pushCallback(e,t){const n=i=>new Promise((o,l)=>{try{const c=e(i);o(c)}catch(c){l(c)}});n.onAbort=t,this.queue.push(n);const r=this.queue.length-1;return()=>{this.queue[r]=()=>Promise.resolve()}}async runMiddleware(e){if(this.auth.currentUser===e)return;const t=[];try{for(const n of this.queue)await n(e),n.onAbort&&t.push(n.onAbort)}catch(n){t.reverse();for(const r of t)try{r()}catch{}throw this.auth._errorFactory.create("login-blocked",{originalMessage:n?.message})}}}/**
 * @license
 * Copyright 2023 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Ai(s,e={}){return Se(s,"GET","/v2/passwordPolicy",Vt(s,e))}/**
 * @license
 * Copyright 2023 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Ci=6;class Vi{constructor(e){const t=e.customStrengthOptions;this.customStrengthOptions={},this.customStrengthOptions.minPasswordLength=t.minPasswordLength??Ci,t.maxPasswordLength&&(this.customStrengthOptions.maxPasswordLength=t.maxPasswordLength),t.containsLowercaseCharacter!==void 0&&(this.customStrengthOptions.containsLowercaseLetter=t.containsLowercaseCharacter),t.containsUppercaseCharacter!==void 0&&(this.customStrengthOptions.containsUppercaseLetter=t.containsUppercaseCharacter),t.containsNumericCharacter!==void 0&&(this.customStrengthOptions.containsNumericCharacter=t.containsNumericCharacter),t.containsNonAlphanumericCharacter!==void 0&&(this.customStrengthOptions.containsNonAlphanumericCharacter=t.containsNonAlphanumericCharacter),this.enforcementState=e.enforcementState,this.enforcementState==="ENFORCEMENT_STATE_UNSPECIFIED"&&(this.enforcementState="OFF"),this.allowedNonAlphanumericCharacters=e.allowedNonAlphanumericCharacters?.join("")??"",this.forceUpgradeOnSignin=e.forceUpgradeOnSignin??!1,this.schemaVersion=e.schemaVersion}validatePassword(e){const t={isValid:!0,passwordPolicy:this};return this.validatePasswordLengthOptions(e,t),this.validatePasswordCharacterOptions(e,t),t.isValid&&(t.isValid=t.meetsMinPasswordLength??!0),t.isValid&&(t.isValid=t.meetsMaxPasswordLength??!0),t.isValid&&(t.isValid=t.containsLowercaseLetter??!0),t.isValid&&(t.isValid=t.containsUppercaseLetter??!0),t.isValid&&(t.isValid=t.containsNumericCharacter??!0),t.isValid&&(t.isValid=t.containsNonAlphanumericCharacter??!0),t}validatePasswordLengthOptions(e,t){const n=this.customStrengthOptions.minPasswordLength,r=this.customStrengthOptions.maxPasswordLength;n&&(t.meetsMinPasswordLength=e.length>=n),r&&(t.meetsMaxPasswordLength=e.length<=r)}validatePasswordCharacterOptions(e,t){this.updatePasswordCharacterOptionsStatuses(t,!1,!1,!1,!1);let n;for(let r=0;r<e.length;r++)n=e.charAt(r),this.updatePasswordCharacterOptionsStatuses(t,n>="a"&&n<="z",n>="A"&&n<="Z",n>="0"&&n<="9",this.allowedNonAlphanumericCharacters.includes(n))}updatePasswordCharacterOptionsStatuses(e,t,n,r,i){this.customStrengthOptions.containsLowercaseLetter&&(e.containsLowercaseLetter||(e.containsLowercaseLetter=t)),this.customStrengthOptions.containsUppercaseLetter&&(e.containsUppercaseLetter||(e.containsUppercaseLetter=n)),this.customStrengthOptions.containsNumericCharacter&&(e.containsNumericCharacter||(e.containsNumericCharacter=r)),this.customStrengthOptions.containsNonAlphanumericCharacter&&(e.containsNonAlphanumericCharacter||(e.containsNonAlphanumericCharacter=i))}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ri{constructor(e,t,n,r){this.app=e,this.heartbeatServiceProvider=t,this.appCheckServiceProvider=n,this.config=r,this.currentUser=null,this.emulatorConfig=null,this.operations=Promise.resolve(),this.authStateSubscription=new us(this),this.idTokenSubscription=new us(this),this.beforeStateQueue=new Pi(this),this.redirectUser=null,this.isProactiveRefreshEnabled=!1,this.EXPECTED_PASSWORD_POLICY_SCHEMA_VERSION=1,this._canInitEmulator=!0,this._isInitialized=!1,this._deleted=!1,this._initializationPromise=null,this._popupRedirectResolver=null,this._errorFactory=Ms,this._agentRecaptchaConfig=null,this._tenantRecaptchaConfigs={},this._projectPasswordPolicy=null,this._tenantPasswordPolicies={},this._resolvePersistenceManagerAvailable=void 0,this.lastNotifiedUid=void 0,this.languageCode=null,this.tenantId=null,this.settings={appVerificationDisabledForTesting:!1},this.frameworks=[],this.name=e.name,this.clientVersion=r.sdkClientVersion,this._persistenceManagerAvailable=new Promise(i=>this._resolvePersistenceManagerAvailable=i)}_initializeWithPersistence(e,t){return t&&(this._popupRedirectResolver=H(t)),this._initializationPromise=this.queue(async()=>{if(!this._deleted){try{this.persistenceManager=await de.create(this,e)}catch(n){Ke(`Failed to initialize persistence: ${n}`),this.persistenceManager=await de.create(this,[])}finally{this._resolvePersistenceManagerAvailable?.()}if(!this._deleted){if(this._popupRedirectResolver?._shouldInitProactively)try{await this._popupRedirectResolver._initialize(this)}catch{}try{await this.initializeCurrentUser(t)}catch(n){Ke(`Failed to initialize current user: ${n}`),await this.directlySetCurrentUser(null).catch(()=>{})}this.lastNotifiedUid=this.currentUser?.uid||null,!this._deleted&&(this._isInitialized=!0)}}}),this._initializationPromise}async _onStorageEvent(){if(this._deleted)return;const e=await this.assertedPersistence.getCurrentUser();if(!(!this.currentUser&&!e)){if(this.currentUser&&e&&this.currentUser.uid===e.uid){this._currentUser._assign(e),await this.currentUser.getIdToken();return}await this._updateCurrentUser(e,!0)}}async initializeCurrentUserFromIdToken(e){try{const t=await Ze(this,{idToken:e}),n=await A._fromGetAccountInfoResponse(this,t,e);await this.directlySetCurrentUser(n)}catch(t){console.warn("FirebaseServerApp could not login user with provided authIdToken: ",t),await this.directlySetCurrentUser(null)}}async initializeCurrentUser(e){if(O(this.app)){const i=this.app.settings.authIdToken;return i?new Promise(o=>{setTimeout(()=>this.initializeCurrentUserFromIdToken(i).then(o,o))}):this.directlySetCurrentUser(null)}const t=await this.assertedPersistence.getCurrentUser();let n=t,r=!1;if(e&&this.config.authDomain){await this.getOrInitRedirectPersistenceManager();const i=this.redirectUser?._redirectEventId,o=n?._redirectEventId,l=await this.tryRedirectSignIn(e);(!i||i===o)&&l?.user&&(n=l.user,r=!0)}if(!n)return this.directlySetCurrentUser(null);if(!n._redirectEventId){if(r)try{await this.beforeStateQueue.runMiddleware(n)}catch(i){n=t,this._popupRedirectResolver._overrideRedirectResult(this,()=>Promise.reject(i))}return n?this.reloadAndSetCurrentUserOrClear(n):this.directlySetCurrentUser(null)}return p(this._popupRedirectResolver,this,"argument-error"),await this.getOrInitRedirectPersistenceManager(),this.redirectUser&&this.redirectUser._redirectEventId===n._redirectEventId?this.directlySetCurrentUser(n):this.reloadAndSetCurrentUserOrClear(n)}async tryRedirectSignIn(e){let t=null;try{t=await this._popupRedirectResolver._completeRedirectFn(this,e,!0)}catch{await this._setRedirectUser(null)}return t}async reloadAndSetCurrentUserOrClear(e){try{await et(e)}catch(t){if(t?.code!=="auth/network-request-failed")return this.directlySetCurrentUser(null)}return this.directlySetCurrentUser(e)}useDeviceLanguage(){this.languageCode=mi()}async _delete(){this._deleted=!0}async updateCurrentUser(e){if(O(this.app))return Promise.reject(ue(this));const t=e?ee(e):null;return t&&p(t.auth.config.apiKey===this.config.apiKey,this,"invalid-user-token"),this._updateCurrentUser(t&&t._clone(this))}async _updateCurrentUser(e,t=!1){if(!this._deleted)return e&&p(this.tenantId===e.tenantId,this,"tenant-id-mismatch"),t||await this.beforeStateQueue.runMiddleware(e),this.queue(async()=>{await this.directlySetCurrentUser(e),this.notifyAuthListeners()})}async signOut(){return O(this.app)?Promise.reject(ue(this)):(await this.beforeStateQueue.runMiddleware(null),(this.redirectPersistenceManager||this._popupRedirectResolver)&&await this._setRedirectUser(null),this._updateCurrentUser(null,!0))}setPersistence(e){return O(this.app)?Promise.reject(ue(this)):this.queue(async()=>{await this.assertedPersistence.setPersistence(H(e))})}_getRecaptchaConfig(){return this.tenantId==null?this._agentRecaptchaConfig:this._tenantRecaptchaConfigs[this.tenantId]}async validatePassword(e){this._getPasswordPolicyInternal()||await this._updatePasswordPolicy();const t=this._getPasswordPolicyInternal();return t.schemaVersion!==this.EXPECTED_PASSWORD_POLICY_SCHEMA_VERSION?Promise.reject(this._errorFactory.create("unsupported-password-policy-schema-version",{})):t.validatePassword(e)}_getPasswordPolicyInternal(){return this.tenantId===null?this._projectPasswordPolicy:this._tenantPasswordPolicies[this.tenantId]}async _updatePasswordPolicy(){const e=await Ai(this),t=new Vi(e);this.tenantId===null?this._projectPasswordPolicy=t:this._tenantPasswordPolicies[this.tenantId]=t}_getPersistenceType(){return this.assertedPersistence.persistence.type}_getPersistence(){return this.assertedPersistence.persistence}_updateErrorMap(e){this._errorFactory=new Oe("auth","Firebase",e())}onAuthStateChanged(e,t,n){return this.registerStateListener(this.authStateSubscription,e,t,n)}beforeAuthStateChanged(e,t){return this.beforeStateQueue.pushCallback(e,t)}onIdTokenChanged(e,t,n){return this.registerStateListener(this.idTokenSubscription,e,t,n)}authStateReady(){return new Promise((e,t)=>{if(this.currentUser)e();else{const n=this.onAuthStateChanged(()=>{n(),e()},t)}})}async revokeAccessToken(e){if(this.currentUser){const t=await this.currentUser.getIdToken(),n={providerId:"apple.com",tokenType:"ACCESS_TOKEN",token:e,idToken:t};this.tenantId!=null&&(n.tenantId=this.tenantId),await ki(this,n)}}toJSON(){return{apiKey:this.config.apiKey,authDomain:this.config.authDomain,appName:this.name,currentUser:this._currentUser?.toJSON()}}async _setRedirectUser(e,t){const n=await this.getOrInitRedirectPersistenceManager(t);return e===null?n.removeCurrentUser():n.setCurrentUser(e)}async getOrInitRedirectPersistenceManager(e){if(!this.redirectPersistenceManager){const t=e&&H(e)||this._popupRedirectResolver;p(t,this,"argument-error"),this.redirectPersistenceManager=await de.create(this,[H(t._redirectPersistence)],"redirectUser"),this.redirectUser=await this.redirectPersistenceManager.getCurrentUser()}return this.redirectPersistenceManager}async _redirectUserForId(e){return this._isInitialized&&await this.queue(async()=>{}),this._currentUser?._redirectEventId===e?this._currentUser:this.redirectUser?._redirectEventId===e?this.redirectUser:null}async _persistUserIfCurrent(e){if(e===this.currentUser)return this.queue(async()=>this.directlySetCurrentUser(e))}_notifyListenersIfCurrent(e){e===this.currentUser&&this.notifyAuthListeners()}_key(){return`${this.config.authDomain}:${this.config.apiKey}:${this.name}`}_startProactiveRefresh(){this.isProactiveRefreshEnabled=!0,this.currentUser&&this._currentUser._startProactiveRefresh()}_stopProactiveRefresh(){this.isProactiveRefreshEnabled=!1,this.currentUser&&this._currentUser._stopProactiveRefresh()}get _currentUser(){return this.currentUser}notifyAuthListeners(){if(!this._isInitialized)return;this.idTokenSubscription.next(this.currentUser);const e=this.currentUser?.uid??null;this.lastNotifiedUid!==e&&(this.lastNotifiedUid=e,this.authStateSubscription.next(this.currentUser))}registerStateListener(e,t,n,r){if(this._deleted)return()=>{};const i=typeof t=="function"?t:t.next.bind(t);let o=!1;const l=this._isInitialized?Promise.resolve():this._initializationPromise;if(p(l,this,"internal-error"),l.then(()=>{o||i(this.currentUser)}).catch(c=>{if(!o)if(typeof t!="function"&&t.error)t.error(c);else if(n)n(c);else throw c}),typeof t=="function"){const c=e.addObserver(t,n,r);return()=>{o=!0,c()}}else{const c=e.addObserver(t);return()=>{o=!0,c()}}}async directlySetCurrentUser(e){if(this.currentUser&&this.currentUser!==e&&this._currentUser._stopProactiveRefresh(),e&&this.isProactiveRefreshEnabled&&e._startProactiveRefresh(),this.currentUser=e,this.persistenceManager)try{e?await this.persistenceManager.setCurrentUser(e):await this.persistenceManager.removeCurrentUser()}catch(t){const n=t?.message||String(t),r=rt(this,"internal-error",`An internal AuthError has occurred: ${n}`);throw r.customData={originalError:t},r}}queue(e){return this.operations=this.operations.then(e,e),this.operations}get assertedPersistence(){return p(this.persistenceManager,this,"internal-error"),this.persistenceManager}_logFramework(e){!e||this.frameworks.includes(e)||(this.frameworks.push(e),this.frameworks.sort(),this.clientVersion=Xs(this.config.clientPlatform,this._getFrameworks()))}_getFrameworks(){return this.frameworks}async _getAdditionalHeaders(){const e={"X-Client-Version":this.clientVersion};this.app.options.appId&&(e["X-Firebase-gmpid"]=this.app.options.appId);const t=await this.heartbeatServiceProvider.getImmediate({optional:!0})?.getHeartbeatsHeader();t&&(e["X-Firebase-Client"]=t);const n=await this._getAppCheckToken();return n&&(e["X-Firebase-AppCheck"]=n),e}async _getAppCheckToken(){if(O(this.app)&&this.app.settings.appCheckToken)return this.app.settings.appCheckToken;const e=await this.appCheckServiceProvider.getImmediate({optional:!0})?.getToken();return e?.error&&Ke(`Error while retrieving App Check token: ${e.error}`),e?.token}}function it(s){return ee(s)}class us{constructor(e){this.auth=e,this.observer=null,this.addObserver=Jn(t=>this.observer=t)}get next(){return p(this.observer,this.auth,"internal-error"),this.observer.next.bind(this.observer)}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */let Lt={async loadJS(){throw new Error("Unable to load external scripts")},recaptchaV2Script:"",recaptchaEnterpriseScript:"",gapiScript:""};function Oi(s){Lt=s}function Li(s){return Lt.loadJS(s)}function Mi(){return Lt.gapiScript}function ji(s){return`__${s}${Math.floor(Math.random()*1e6)}`}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Gi(s,e){const t=As(s,"auth");if(t.isInitialized()){const r=t.getImmediate(),i=t.getOptions();if(we(i,e??{}))return r;j(r,"already-initialized")}return t.initialize({options:e})}function Ui(s,e){const t=e?.persistence||[],n=(Array.isArray(t)?t:[t]).map(H);e?.errorMap&&s._updateErrorMap(e.errorMap),s._initializeWithPersistence(n,e?.popupRedirectResolver)}function Bi(s,e,t){const n=it(s);p(/^https?:\/\//.test(e),n,"invalid-emulator-scheme");const r=!1,i=Qs(e),{host:o,port:l}=$i(e),c=l===null?"":`:${l}`,d={url:`${i}//${o}${c}/`},m=Object.freeze({host:o,port:l,protocol:i.replace(":",""),options:Object.freeze({disableWarnings:r})});if(!n._canInitEmulator){p(n.config.emulator&&n.emulatorConfig,n,"emulator-config-failed"),p(we(d,n.config.emulator)&&we(m,n.emulatorConfig),n,"emulator-config-failed");return}n.config.emulator=d,n.emulatorConfig=m,n.settings.appVerificationDisabledForTesting=!0,Dt(o)?Qn(`${i}//${o}${c}`):Fi()}function Qs(s){const e=s.indexOf(":");return e<0?"":s.substr(0,e+1)}function $i(s){const e=Qs(s),t=/(\/\/)?([^?#/]+)/.exec(s.substr(e.length));if(!t)return{host:"",port:null};const n=t[2].split("@").pop()||"",r=/^(\[[^\]]+\])(:|$)/.exec(n);if(r){const i=r[1];return{host:i,port:ds(n.substr(i.length+1))}}else{const[i,o]=n.split(":");return{host:i,port:ds(o)}}}function ds(s){if(!s)return null;const e=Number(s);return isNaN(e)?null:e}function Fi(){function s(){const e=document.createElement("p"),t=e.style;e.innerText="Running in emulator mode. Do not use with production credentials.",t.position="fixed",t.width="100%",t.backgroundColor="#ffffff",t.border=".1em solid #000000",t.color="#b50000",t.bottom="0px",t.left="0px",t.margin="0px",t.zIndex="10000",t.textAlign="center",e.classList.add("firebase-emulator-warning"),document.body.appendChild(e)}typeof console<"u"&&typeof console.info=="function"&&console.info("WARNING: You are using the Auth Emulator, which is intended for local testing only.  Do not use with production credentials."),typeof window<"u"&&typeof document<"u"&&(document.readyState==="loading"?window.addEventListener("DOMContentLoaded",s):s())}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Zs{constructor(e,t){this.providerId=e,this.signInMethod=t}toJSON(){return F("not implemented")}_getIdTokenResponse(e){return F("not implemented")}_linkToIdToken(e,t){return F("not implemented")}_getReauthenticationResolver(e){return F("not implemented")}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Ne(s,e){return Ni(s,"POST","/v1/accounts:signInWithIdp",Vt(s,e))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Hi="http://localhost";class pe extends Zs{constructor(){super(...arguments),this.pendingToken=null}static _fromParams(e){const t=new pe(e.providerId,e.signInMethod);return e.idToken||e.accessToken?(e.idToken&&(t.idToken=e.idToken),e.accessToken&&(t.accessToken=e.accessToken),e.nonce&&!e.pendingToken&&(t.nonce=e.nonce),e.pendingToken&&(t.pendingToken=e.pendingToken)):e.oauthToken&&e.oauthTokenSecret?(t.accessToken=e.oauthToken,t.secret=e.oauthTokenSecret):j("argument-error"),t}toJSON(){return{idToken:this.idToken,accessToken:this.accessToken,secret:this.secret,nonce:this.nonce,pendingToken:this.pendingToken,providerId:this.providerId,signInMethod:this.signInMethod}}static fromJSON(e){const t=typeof e=="string"?JSON.parse(e):e,{providerId:n,signInMethod:r,...i}=t;if(!n||!r)return null;const o=new pe(n,r);return o.idToken=i.idToken||void 0,o.accessToken=i.accessToken||void 0,o.secret=i.secret,o.nonce=i.nonce,o.pendingToken=i.pendingToken||null,o}_getIdTokenResponse(e){const t=this.buildRequest();return Ne(e,t)}_linkToIdToken(e,t){const n=this.buildRequest();return n.idToken=t,Ne(e,n)}_getReauthenticationResolver(e){const t=this.buildRequest();return t.autoCreate=!1,Ne(e,t)}buildRequest(){const e={requestUri:Hi,returnSecureToken:!0};if(this.pendingToken)e.pendingToken=this.pendingToken;else{const t={};this.idToken&&(t.id_token=this.idToken),this.accessToken&&(t.access_token=this.accessToken),this.secret&&(t.oauth_token_secret=this.secret),t.providerId=this.providerId,this.nonce&&!this.pendingToken&&(t.nonce=this.nonce),e.postBody=Le(t)}return e}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Mt{constructor(e){this.providerId=e,this.defaultLanguageCode=null,this.customParameters={}}setDefaultLanguage(e){this.defaultLanguageCode=e}setCustomParameters(e){return this.customParameters=e,this}getCustomParameters(){return this.customParameters}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ge extends Mt{constructor(){super(...arguments),this.scopes=[]}addScope(e){return this.scopes.includes(e)||this.scopes.push(e),this}getScopes(){return[...this.scopes]}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class J extends Ge{constructor(){super("facebook.com")}static credential(e){return pe._fromParams({providerId:J.PROVIDER_ID,signInMethod:J.FACEBOOK_SIGN_IN_METHOD,accessToken:e})}static credentialFromResult(e){return J.credentialFromTaggedObject(e)}static credentialFromError(e){return J.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e||!("oauthAccessToken"in e)||!e.oauthAccessToken)return null;try{return J.credential(e.oauthAccessToken)}catch{return null}}}J.FACEBOOK_SIGN_IN_METHOD="facebook.com";J.PROVIDER_ID="facebook.com";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class L extends Ge{constructor(){super("google.com"),this.addScope("profile")}static credential(e,t){return pe._fromParams({providerId:L.PROVIDER_ID,signInMethod:L.GOOGLE_SIGN_IN_METHOD,idToken:e,accessToken:t})}static credentialFromResult(e){return L.credentialFromTaggedObject(e)}static credentialFromError(e){return L.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e)return null;const{oauthIdToken:t,oauthAccessToken:n}=e;if(!t&&!n)return null;try{return L.credential(t,n)}catch{return null}}}L.GOOGLE_SIGN_IN_METHOD="google.com";L.PROVIDER_ID="google.com";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Y extends Ge{constructor(){super("github.com")}static credential(e){return pe._fromParams({providerId:Y.PROVIDER_ID,signInMethod:Y.GITHUB_SIGN_IN_METHOD,accessToken:e})}static credentialFromResult(e){return Y.credentialFromTaggedObject(e)}static credentialFromError(e){return Y.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e||!("oauthAccessToken"in e)||!e.oauthAccessToken)return null;try{return Y.credential(e.oauthAccessToken)}catch{return null}}}Y.GITHUB_SIGN_IN_METHOD="github.com";Y.PROVIDER_ID="github.com";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class X extends Ge{constructor(){super("twitter.com")}static credential(e,t){return pe._fromParams({providerId:X.PROVIDER_ID,signInMethod:X.TWITTER_SIGN_IN_METHOD,oauthToken:e,oauthTokenSecret:t})}static credentialFromResult(e){return X.credentialFromTaggedObject(e)}static credentialFromError(e){return X.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e)return null;const{oauthAccessToken:t,oauthTokenSecret:n}=e;if(!t||!n)return null;try{return X.credential(t,n)}catch{return null}}}X.TWITTER_SIGN_IN_METHOD="twitter.com";X.PROVIDER_ID="twitter.com";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class ye{constructor(e){this.user=e.user,this.providerId=e.providerId,this._tokenResponse=e._tokenResponse,this.operationType=e.operationType}static async _fromIdTokenResponse(e,t,n,r=!1){const i=await A._fromIdTokenResponse(e,n,r),o=hs(n);return new ye({user:i,providerId:o,_tokenResponse:n,operationType:t})}static async _forOperation(e,t,n){await e._updateTokensIfNecessary(n,!0);const r=hs(n);return new ye({user:e,providerId:r,_tokenResponse:n,operationType:t})}}function hs(s){return s.providerId?s.providerId:"phoneNumber"in s?"phone":null}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class tt extends Z{constructor(e,t,n,r){super(t.code,t.message),this.operationType=n,this.user=r,Object.setPrototypeOf(this,tt.prototype),this.customData={appName:e.name,tenantId:e.tenantId??void 0,_serverResponse:t.customData._serverResponse,operationType:n}}static _fromErrorAndOperation(e,t,n,r){return new tt(e,t,n,r)}}function en(s,e,t,n){return(e==="reauthenticate"?t._getReauthenticationResolver(s):t._getIdTokenResponse(s)).catch(i=>{throw i.code==="auth/multi-factor-auth-required"?tt._fromErrorAndOperation(s,i,e,n):i})}async function Wi(s,e,t=!1){const n=await Re(s,e._linkToIdToken(s.auth,await s.getIdToken()),t);return ye._forOperation(s,"link",n)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function zi(s,e,t=!1){const{auth:n}=s;if(O(n.app))return Promise.reject(ue(n));const r="reauthenticate";try{const i=await Re(s,en(n,r,e,s),t);p(i.idToken,n,"internal-error");const o=Rt(i.idToken);p(o,n,"internal-error");const{sub:l}=o;return p(s.uid===l,n,"user-mismatch"),ye._forOperation(s,r,i)}catch(i){throw i?.code==="auth/user-not-found"&&j(n,"user-mismatch"),i}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Ki(s,e,t=!1){if(O(s.app))return Promise.reject(ue(s));const n="signIn",r=await en(s,n,e),i=await ye._fromIdTokenResponse(s,n,r);return t||await s._updateCurrentUser(i.user),i}function qi(s,e,t,n){return ee(s).onIdTokenChanged(e,t,n)}function Ji(s,e,t){return ee(s).beforeAuthStateChanged(e,t)}function Yi(s,e,t,n){return ee(s).onAuthStateChanged(e,t,n)}function Xi(s){return ee(s).signOut()}const st="__sak";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class tn{constructor(e,t){this.storageRetriever=e,this.type=t}_isAvailable(){try{return this.storage?(this.storage.setItem(st,"1"),this.storage.removeItem(st),Promise.resolve(!0)):Promise.resolve(!1)}catch{return Promise.resolve(!1)}}_set(e,t){return this.storage.setItem(e,JSON.stringify(t)),Promise.resolve()}_get(e){const t=this.storage.getItem(e);return Promise.resolve(t?JSON.parse(t):null)}_remove(e){return this.storage.removeItem(e),Promise.resolve()}get storage(){return this.storageRetriever()}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Qi=1e3,Zi=10;class sn extends tn{constructor(){super(()=>window.localStorage,"LOCAL"),this.boundEventHandler=(e,t)=>this.onStorageEvent(e,t),this.listeners={},this.localCache={},this.pollTimer=null,this.fallbackToPolling=Ys(),this._shouldAllowMigration=!0}forAllChangedKeys(e){for(const t of Object.keys(this.listeners)){const n=this.storage.getItem(t),r=this.localCache[t];n!==r&&e(t,r,n)}}onStorageEvent(e,t=!1){if(!e.key){this.forAllChangedKeys((o,l,c)=>{this.notifyListeners(o,c)});return}const n=e.key;t?this.detachListener():this.stopPolling();const r=()=>{const o=this.storage.getItem(n);!t&&this.localCache[n]===o||this.notifyListeners(n,o)},i=this.storage.getItem(n);Di()&&i!==e.newValue&&e.newValue!==e.oldValue?setTimeout(r,Zi):r()}notifyListeners(e,t){this.localCache[e]=t;const n=this.listeners[e];if(n)for(const r of Array.from(n))r(t&&JSON.parse(t))}startPolling(){this.stopPolling(),this.pollTimer=setInterval(()=>{this.forAllChangedKeys((e,t,n)=>{this.onStorageEvent(new StorageEvent("storage",{key:e,oldValue:t,newValue:n}),!0)})},Qi)}stopPolling(){this.pollTimer&&(clearInterval(this.pollTimer),this.pollTimer=null)}attachListener(){window.addEventListener("storage",this.boundEventHandler)}detachListener(){window.removeEventListener("storage",this.boundEventHandler)}_addListener(e,t){Object.keys(this.listeners).length===0&&(this.fallbackToPolling?this.startPolling():this.attachListener()),this.listeners[e]||(this.listeners[e]=new Set,this.localCache[e]=this.storage.getItem(e)),this.listeners[e].add(t)}_removeListener(e,t){this.listeners[e]&&(this.listeners[e].delete(t),this.listeners[e].size===0&&delete this.listeners[e]),Object.keys(this.listeners).length===0&&(this.detachListener(),this.stopPolling())}async _set(e,t){await super._set(e,t),this.localCache[e]=JSON.stringify(t)}async _get(e){const t=await super._get(e);return this.localCache[e]=JSON.stringify(t),t}async _remove(e){await super._remove(e),delete this.localCache[e]}}sn.type="LOCAL";const ea=sn;/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class nn extends tn{constructor(){super(()=>window.sessionStorage,"SESSION")}_addListener(e,t){}_removeListener(e,t){}}nn.type="SESSION";const rn=nn;/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function ta(s){return Promise.all(s.map(async e=>{try{return{fulfilled:!0,value:await e}}catch(t){return{fulfilled:!1,reason:t}}}))}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class at{constructor(e){this.eventTarget=e,this.handlersMap={},this.boundEventHandler=this.handleEvent.bind(this)}static _getInstance(e){const t=this.receivers.find(r=>r.isListeningto(e));if(t)return t;const n=new at(e);return this.receivers.push(n),n}isListeningto(e){return this.eventTarget===e}async handleEvent(e){const t=e,{eventId:n,eventType:r,data:i}=t.data,o=this.handlersMap[r];if(!o?.size)return;t.ports[0].postMessage({status:"ack",eventId:n,eventType:r});const l=Array.from(o).map(async d=>d(t.origin,i)),c=await ta(l);t.ports[0].postMessage({status:"done",eventId:n,eventType:r,response:c})}_subscribe(e,t){Object.keys(this.handlersMap).length===0&&this.eventTarget.addEventListener("message",this.boundEventHandler),this.handlersMap[e]||(this.handlersMap[e]=new Set),this.handlersMap[e].add(t)}_unsubscribe(e,t){this.handlersMap[e]&&t&&this.handlersMap[e].delete(t),(!t||this.handlersMap[e].size===0)&&delete this.handlersMap[e],Object.keys(this.handlersMap).length===0&&this.eventTarget.removeEventListener("message",this.boundEventHandler)}}at.receivers=[];/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function jt(s="",e=10){let t="";for(let n=0;n<e;n++)t+=Math.floor(Math.random()*10);return s+t}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class sa{constructor(e){this.target=e,this.handlers=new Set}removeMessageHandler(e){e.messageChannel&&(e.messageChannel.port1.removeEventListener("message",e.onMessage),e.messageChannel.port1.close()),this.handlers.delete(e)}async _send(e,t,n=50){const r=typeof MessageChannel<"u"?new MessageChannel:null;if(!r)throw new Error("connection_unavailable");let i,o;return new Promise((l,c)=>{const d=jt("",20);r.port1.start();const m=setTimeout(()=>{c(new Error("unsupported_event"))},n);o={messageChannel:r,onMessage(g){const w=g;if(w.data.eventId===d)switch(w.data.status){case"ack":clearTimeout(m),i=setTimeout(()=>{c(new Error("timeout"))},3e3);break;case"done":clearTimeout(i),l(w.data.response);break;default:clearTimeout(m),clearTimeout(i),c(new Error("invalid_response"));break}}},this.handlers.add(o),r.port1.addEventListener("message",o.onMessage),this.target.postMessage({eventType:e,eventId:d,data:t},[r.port2])}).finally(()=>{o&&this.removeMessageHandler(o)})}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function M(){return window}function na(s){M().location.href=s}/**
 * @license
 * Copyright 2020 Google LLC.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function an(){return typeof M().WorkerGlobalScope<"u"&&typeof M().importScripts=="function"}async function ra(){if(!navigator?.serviceWorker)return null;try{return(await navigator.serviceWorker.ready).active}catch{return null}}function ia(){return navigator?.serviceWorker?.controller||null}function aa(){return an()?self:null}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const on="firebaseLocalStorageDb",oa=1,nt="firebaseLocalStorage",ln="fbase_key";class Ue{constructor(e){this.request=e}toPromise(){return new Promise((e,t)=>{this.request.addEventListener("success",()=>{e(this.request.result)}),this.request.addEventListener("error",()=>{t(this.request.error)})})}}function ot(s,e){return s.transaction([nt],e?"readwrite":"readonly").objectStore(nt)}function la(){const s=indexedDB.deleteDatabase(on);return new Ue(s).toPromise()}function cn(){const s=indexedDB.open(on,oa);return new Promise((e,t)=>{s.addEventListener("error",()=>{t(s.error)}),s.addEventListener("upgradeneeded",()=>{const n=s.result;try{n.createObjectStore(nt,{keyPath:ln})}catch(r){t(r)}}),s.addEventListener("success",async()=>{const n=s.result;n.objectStoreNames.contains(nt)?e(n):(n.close(),await la(),e(await cn()))})})}async function ps(s,e,t){const n=ot(s,!0).put({[ln]:e,value:t});return new Ue(n).toPromise()}async function ca(s,e){const t=ot(s,!1).get(e),n=await new Ue(t).toPromise();return n===void 0?null:n.value}function ms(s,e){const t=ot(s,!0).delete(e);return new Ue(t).toPromise()}const ua=800,da=3;class un{registerLifecycleListeners(){typeof window<"u"&&typeof window.addEventListener=="function"&&(window.addEventListener("pagehide",this.onPageHide),window.addEventListener("pageshow",this.onPageShow))}unregisterLifecycleListeners(){typeof window<"u"&&typeof window.removeEventListener=="function"&&(window.removeEventListener("pagehide",this.onPageHide),window.removeEventListener("pageshow",this.onPageShow))}constructor(){this.type="LOCAL",this.dbPromise=null,this._shouldAllowMigration=!0,this.listeners={},this.localCache={},this.pollTimer=null,this.isClosing=!1,this.pendingWrites=0,this.receiver=null,this.sender=null,this.serviceWorkerReceiverAvailable=!1,this.activeServiceWorker=null,this.onPageHide=()=>{this.isClosing=!0,this.stopPolling(),this.dbPromise&&(this.dbPromise.then(e=>e.close()).catch(()=>{}),this.dbPromise=null)},this.onPageShow=()=>{this.isClosing&&(this.isClosing=!1,Object.keys(this.listeners).length>0&&this.startPolling())},this._workerInitializationPromise=this.initializeServiceWorkerMessaging().then(()=>{},()=>{})}async _openDb(){return this.dbPromise?this.dbPromise:(this.dbPromise=cn(),this.dbPromise.catch(()=>{this.dbPromise=null}),this.dbPromise)}async _withRetries(e){let t=0;for(;;)try{const n=await this._openDb();return await e(n)}catch(n){if(t++>da)throw n;if(this.dbPromise){const r=this.dbPromise;this.dbPromise=null;try{(await r).close()}catch{}}}}async initializeServiceWorkerMessaging(){return an()?this.initializeReceiver():this.initializeSender()}async initializeReceiver(){this.receiver=at._getInstance(aa()),this.receiver._subscribe("keyChanged",async(e,t)=>({keyProcessed:(await this._poll()).includes(t.key)})),this.receiver._subscribe("ping",async(e,t)=>["keyChanged"])}async initializeSender(){if(this.activeServiceWorker=await ra(),!this.activeServiceWorker)return;this.sender=new sa(this.activeServiceWorker);const e=await this.sender._send("ping",{},800);e&&e[0]?.fulfilled&&e[0]?.value.includes("keyChanged")&&(this.serviceWorkerReceiverAvailable=!0)}async notifyServiceWorker(e){if(!(!this.sender||!this.activeServiceWorker||ia()!==this.activeServiceWorker))try{await this.sender._send("keyChanged",{key:e},this.serviceWorkerReceiverAvailable?800:50)}catch{}}async _isAvailable(){try{return indexedDB?(await this._withRetries(async e=>{await ps(e,st,"1"),await ms(e,st)}),!0):!1}catch{}return!1}async _withPendingWrite(e){this.pendingWrites++;try{await e()}finally{this.pendingWrites--}}async _set(e,t){return this._withPendingWrite(async()=>(await this._withRetries(n=>ps(n,e,t)),this.localCache[e]=t,this.notifyServiceWorker(e)))}async _get(e){const t=await this._withRetries(n=>ca(n,e));return this.localCache[e]=t,t}async _remove(e){return this._withPendingWrite(async()=>(await this._withRetries(t=>ms(t,e)),delete this.localCache[e],this.notifyServiceWorker(e)))}async _poll(){if(this.isClosing)return[];try{const e=await this._withRetries(r=>{const i=ot(r,!1).getAll();return new Ue(i).toPromise()});if(this.isClosing)return[];if(!e)return[];if(this.pendingWrites!==0)return[];const t=[],n=new Set;if(e.length!==0)for(const{fbase_key:r,value:i}of e)n.add(r),JSON.stringify(this.localCache[r])!==JSON.stringify(i)&&(this.notifyListeners(r,i),t.push(r));for(const r of Object.keys(this.localCache))this.localCache[r]&&!n.has(r)&&(this.notifyListeners(r,null),t.push(r));return t}catch(e){return this.isClosing||Ke(`Firebase Auth cross-tab polling failed with error: ${e}`),[]}}notifyListeners(e,t){this.localCache[e]=t;const n=this.listeners[e];if(n)for(const r of Array.from(n))r(t)}startPolling(){this.stopPolling(),this.pollTimer=setInterval(async()=>this._poll(),ua)}stopPolling(){this.pollTimer&&(clearInterval(this.pollTimer),this.pollTimer=null)}_addListener(e,t){Object.keys(this.listeners).length===0&&(this.startPolling(),this.registerLifecycleListeners()),this.listeners[e]||(this.listeners[e]=new Set,this._get(e)),this.listeners[e].add(t)}_removeListener(e,t){this.listeners[e]&&(this.listeners[e].delete(t),this.listeners[e].size===0&&delete this.listeners[e]),Object.keys(this.listeners).length===0&&(this.stopPolling(),this.unregisterLifecycleListeners())}}un.type="LOCAL";const ha=un;new je(3e4,6e4);/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function dn(s,e){return e?H(e):(p(s._popupRedirectResolver,s,"argument-error"),s._popupRedirectResolver)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Gt extends Zs{constructor(e){super("custom","custom"),this.params=e}_getIdTokenResponse(e){return Ne(e,this._buildIdpRequest())}_linkToIdToken(e,t){return Ne(e,this._buildIdpRequest(t))}_getReauthenticationResolver(e){return Ne(e,this._buildIdpRequest())}_buildIdpRequest(e){const t={requestUri:this.params.requestUri,sessionId:this.params.sessionId,postBody:this.params.postBody,tenantId:this.params.tenantId,pendingToken:this.params.pendingToken,returnSecureToken:!0,returnIdpCredential:!0};return e&&(t.idToken=e),t}}function pa(s){return Ki(s.auth,new Gt(s),s.bypassAuthState)}function ma(s){const{auth:e,user:t}=s;return p(t,e,"internal-error"),zi(t,new Gt(s),s.bypassAuthState)}async function fa(s){const{auth:e,user:t}=s;return p(t,e,"internal-error"),Wi(t,new Gt(s),s.bypassAuthState)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class hn{constructor(e,t,n,r,i=!1){this.auth=e,this.resolver=n,this.user=r,this.bypassAuthState=i,this.pendingPromise=null,this.eventManager=null,this.filter=Array.isArray(t)?t:[t]}execute(){return new Promise(async(e,t)=>{this.pendingPromise={resolve:e,reject:t};try{this.eventManager=await this.resolver._initialize(this.auth),await this.onExecution(),this.eventManager.registerConsumer(this)}catch(n){this.reject(n)}})}async onAuthEvent(e){const{urlResponse:t,sessionId:n,postBody:r,tenantId:i,error:o,type:l}=e;if(o){this.reject(o);return}const c={auth:this.auth,requestUri:t,sessionId:n,tenantId:i||void 0,postBody:r||void 0,user:this.user,bypassAuthState:this.bypassAuthState};try{this.resolve(await this.getIdpTask(l)(c))}catch(d){this.reject(d)}}onError(e){this.reject(e)}getIdpTask(e){switch(e){case"signInViaPopup":case"signInViaRedirect":return pa;case"linkViaPopup":case"linkViaRedirect":return fa;case"reauthViaPopup":case"reauthViaRedirect":return ma;default:j(this.auth,"internal-error")}}resolve(e){z(this.pendingPromise,"Pending promise was never set"),this.pendingPromise.resolve(e),this.unregisterAndCleanUp()}reject(e){z(this.pendingPromise,"Pending promise was never set"),this.pendingPromise.reject(e),this.unregisterAndCleanUp()}unregisterAndCleanUp(){this.eventManager&&this.eventManager.unregisterConsumer(this),this.pendingPromise=null,this.cleanUp()}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const ga=new je(2e3,1e4);async function ba(s,e,t){if(O(s.app))return Promise.reject(C(s,"operation-not-supported-in-this-environment"));const n=it(s);di(s,e,Mt);const r=dn(n,t);return new ce(n,"signInViaPopup",e,r).executeNotNull()}class ce extends hn{constructor(e,t,n,r,i){super(e,t,r,i),this.provider=n,this.authWindow=null,this.pollId=null,ce.currentPopupAction&&ce.currentPopupAction.cancel(),ce.currentPopupAction=this}async executeNotNull(){const e=await this.execute();return p(e,this.auth,"internal-error"),e}async onExecution(){z(this.filter.length===1,"Popup operations only handle one event");const e=jt();this.authWindow=await this.resolver._openPopup(this.auth,this.provider,this.filter[0],e),this.authWindow.associatedEvent=e,this.resolver._originValidation(this.auth).catch(t=>{this.reject(t)}),this.resolver._isIframeWebStorageSupported(this.auth,t=>{t||this.reject(C(this.auth,"web-storage-unsupported"))}),this.pollUserCancellation()}get eventId(){return this.authWindow?.associatedEvent||null}cancel(){this.reject(C(this.auth,"cancelled-popup-request"))}cleanUp(){this.authWindow&&this.authWindow.close(),this.pollId&&window.clearTimeout(this.pollId),this.authWindow=null,this.pollId=null,ce.currentPopupAction=null}pollUserCancellation(){const e=()=>{if(this.authWindow?.window?.closed){this.pollId=window.setTimeout(()=>{this.pollId=null,this.reject(C(this.auth,"popup-closed-by-user"))},8e3);return}this.pollId=window.setTimeout(e,ga.get())};e()}}ce.currentPopupAction=null;/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Na="pendingRedirect",Ye=new Map;class wa extends hn{constructor(e,t,n=!1){super(e,["signInViaRedirect","linkViaRedirect","reauthViaRedirect","unknown"],t,void 0,n),this.eventId=null}async execute(){let e=Ye.get(this.auth._key());if(!e){try{const n=await va(this.resolver,this.auth)?await super.execute():null;e=()=>Promise.resolve(n)}catch(t){e=()=>Promise.reject(t)}Ye.set(this.auth._key(),e)}return this.bypassAuthState||Ye.set(this.auth._key(),()=>Promise.resolve(null)),e()}async onAuthEvent(e){if(e.type==="signInViaRedirect")return super.onAuthEvent(e);if(e.type==="unknown"){this.resolve(null);return}if(e.eventId){const t=await this.auth._redirectUserForId(e.eventId);if(t)return this.user=t,super.onAuthEvent(e);this.resolve(null)}}async onExecution(){}cleanUp(){}}async function va(s,e){const t=xa(e),n=Sa(s);if(!await n._isAvailable())return!1;const r=await n._get(t)==="true";return await n._remove(t),r}function ya(s,e){Ye.set(s._key(),e)}function Sa(s){return H(s._redirectPersistence)}function xa(s){return Je(Na,s.config.apiKey,s.name)}async function Ea(s,e,t=!1){if(O(s.app))return Promise.reject(ue(s));const n=it(s),r=dn(n,e),o=await new wa(n,r,t).execute();return o&&!t&&(delete o.user._redirectEventId,await n._persistUserIfCurrent(o.user),await n._setRedirectUser(null,e)),o}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const _a=600*1e3;class Ia{constructor(e){this.auth=e,this.cachedEventUids=new Set,this.consumers=new Set,this.queuedRedirectEvent=null,this.hasHandledPotentialRedirect=!1,this.lastProcessedEventTime=Date.now()}registerConsumer(e){this.consumers.add(e),this.queuedRedirectEvent&&this.isEventForConsumer(this.queuedRedirectEvent,e)&&(this.sendToConsumer(this.queuedRedirectEvent,e),this.saveEventToCache(this.queuedRedirectEvent),this.queuedRedirectEvent=null)}unregisterConsumer(e){this.consumers.delete(e)}onEvent(e){if(this.hasEventBeenHandled(e))return!1;let t=!1;return this.consumers.forEach(n=>{this.isEventForConsumer(e,n)&&(t=!0,this.sendToConsumer(e,n),this.saveEventToCache(e))}),this.hasHandledPotentialRedirect||!ka(e)||(this.hasHandledPotentialRedirect=!0,t||(this.queuedRedirectEvent=e,t=!0)),t}sendToConsumer(e,t){if(e.error&&!pn(e)){const n=e.error.code?.split("auth/")[1]||"internal-error";t.onError(C(this.auth,n))}else t.onAuthEvent(e)}isEventForConsumer(e,t){const n=t.eventId===null||!!e.eventId&&e.eventId===t.eventId;return t.filter.includes(e.type)&&n}hasEventBeenHandled(e){return Date.now()-this.lastProcessedEventTime>=_a&&this.cachedEventUids.clear(),this.cachedEventUids.has(fs(e))}saveEventToCache(e){this.cachedEventUids.add(fs(e)),this.lastProcessedEventTime=Date.now()}}function fs(s){return[s.type,s.eventId,s.sessionId,s.tenantId].filter(e=>e).join("-")}function pn({type:s,error:e}){return s==="unknown"&&e?.code==="auth/no-auth-event"}function ka(s){switch(s.type){case"signInViaRedirect":case"linkViaRedirect":case"reauthViaRedirect":return!0;case"unknown":return pn(s);default:return!1}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Ta(s,e={}){return Se(s,"GET","/v1/projects",e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Da=/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/,Pa=/^https?/;async function Aa(s){if(s.config.emulator)return;const{authorizedDomains:e}=await Ta(s);for(const t of e)try{if(Ca(t))return}catch{}j(s,"unauthorized-domain")}function Ca(s){const e=_t(),{protocol:t,hostname:n}=new URL(e);if(s.startsWith("chrome-extension://")){const o=new URL(s);return o.hostname===""&&n===""?t==="chrome-extension:"&&s.replace("chrome-extension://","")===e.replace("chrome-extension://",""):t==="chrome-extension:"&&o.hostname===n}if(!Pa.test(t))return!1;if(Da.test(s))return n===s;const r=s.replace(/\./g,"\\.");return new RegExp("^(.+\\."+r+"|"+r+")$","i").test(n)}/**
 * @license
 * Copyright 2020 Google LLC.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Va=new je(3e4,6e4);function gs(){const s=M().___jsl;if(s?.H){for(const e of Object.keys(s.H))if(s.H[e].r=s.H[e].r||[],s.H[e].L=s.H[e].L||[],s.H[e].r=[...s.H[e].L],s.CP)for(let t=0;t<s.CP.length;t++)s.CP[t]=null}}function Ra(s){return new Promise((e,t)=>{function n(){gs(),gapi.load("gapi.iframes",{callback:()=>{e(gapi.iframes.getContext())},ontimeout:()=>{gs(),t(C(s,"network-request-failed"))},timeout:Va.get()})}if(M().gapi?.iframes?.Iframe)e(gapi.iframes.getContext());else if(M().gapi?.load)n();else{const r=ji("iframefcb");return M()[r]=()=>{gapi.load?n():t(C(s,"network-request-failed"))},Li(`${Mi()}?onload=${r}`).catch(i=>t(i))}}).catch(e=>{throw Xe=null,e})}let Xe=null;function Oa(s){return Xe=Xe||Ra(s),Xe}/**
 * @license
 * Copyright 2020 Google LLC.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const La=new je(5e3,15e3),Ma="__/auth/iframe",ja="emulator/auth/iframe",Ga={style:{position:"absolute",top:"-100px",width:"1px",height:"1px"},"aria-hidden":"true",tabindex:"-1"},Ua=new Map([["identitytoolkit.googleapis.com","p"],["staging-identitytoolkit.sandbox.googleapis.com","s"],["test-identitytoolkit.sandbox.googleapis.com","t"]]);function Ba(s){const e=s.config;p(e.authDomain,s,"auth-domain-config-required");const t=e.emulator?Ct(e,ja):`https://${s.config.authDomain}/${Ma}`,n={apiKey:e.apiKey,appName:s.name,v:Me},r=Ua.get(s.config.apiHost);r&&(n.eid=r);const i=s._getFrameworks();return i.length&&(n.fw=i.join(",")),`${t}?${Le(n).slice(1)}`}async function $a(s){const e=await Oa(s),t=M().gapi;return p(t,s,"internal-error"),e.open({where:document.body,url:Ba(s),messageHandlersFilter:t.iframes.CROSS_ORIGIN_IFRAMES_FILTER,attributes:Ga,dontclear:!0},n=>new Promise(async(r,i)=>{await n.restyle({setHideOnLeave:!1});const o=C(s,"network-request-failed"),l=M().setTimeout(()=>{i(o)},La.get());function c(){M().clearTimeout(l),r(n)}n.ping(c).then(c,()=>{i(o)})}))}/**
 * @license
 * Copyright 2020 Google LLC.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Fa={location:"yes",resizable:"yes",statusbar:"yes",toolbar:"no"},Ha=500,Wa=600,za="_blank",Ka="http://localhost";class bs{constructor(e){this.window=e,this.associatedEvent=null}close(){if(this.window)try{this.window.close()}catch{}}}function qa(s,e,t,n=Ha,r=Wa){const i=Math.max((window.screen.availHeight-r)/2,0).toString(),o=Math.max((window.screen.availWidth-n)/2,0).toString();let l="";const c={...Fa,width:n.toString(),height:r.toString(),top:i,left:o},d=x().toLowerCase();t&&(l=Ws(d)?za:t),Fs(d)&&(e=e||Ka,c.scrollbars="yes");const m=Object.entries(c).reduce((w,[f,b])=>`${w}${f}=${b},`,"");if(Ti(d)&&l!=="_self")return Ja(e||"",l),new bs(null);const g=window.open(e||"",l,m);p(g,s,"popup-blocked");try{g.focus()}catch{}return new bs(g)}function Ja(s,e){const t=document.createElement("a");t.href=s,t.target=e;const n=document.createEvent("MouseEvent");n.initMouseEvent("click",!0,!0,window,1,0,0,0,0,!1,!1,!1,!1,1,null),t.dispatchEvent(n)}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Ya="__/auth/handler",Xa="emulator/auth/handler",Qa=encodeURIComponent("fac");async function Ns(s,e,t,n,r,i){p(s.config.authDomain,s,"auth-domain-config-required"),p(s.config.apiKey,s,"invalid-api-key");const o={apiKey:s.config.apiKey,appName:s.name,authType:t,redirectUrl:n,v:Me,eventId:r};if(e instanceof Mt){e.setDefaultLanguage(s.languageCode),o.providerId=e.providerId||"",qn(e.getCustomParameters())||(o.customParameters=JSON.stringify(e.getCustomParameters()));for(const[m,g]of Object.entries({}))o[m]=g}if(e instanceof Ge){const m=e.getScopes().filter(g=>g!=="");m.length>0&&(o.scopes=m.join(","))}s.tenantId&&(o.tid=s.tenantId);const l=o;for(const m of Object.keys(l))l[m]===void 0&&delete l[m];const c=await s._getAppCheckToken(),d=c?`#${Qa}=${encodeURIComponent(c)}`:"";return`${Za(s)}?${Le(l).slice(1)}${d}`}function Za({config:s}){return s.emulator?Ct(s,Xa):`https://${s.authDomain}/${Ya}`}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const wt="webStorageSupport";class eo{constructor(){this.eventManagers={},this.iframes={},this.originValidationPromises={},this._redirectPersistence=rn,this._completeRedirectFn=Ea,this._overrideRedirectResult=ya}async _openPopup(e,t,n,r){z(this.eventManagers[e._key()]?.manager,"_initialize() not called before _openPopup()");const i=await Ns(e,t,n,_t(),r);return qa(e,i,jt())}async _openRedirect(e,t,n,r){await this._originValidation(e);const i=await Ns(e,t,n,_t(),r);return na(i),new Promise(()=>{})}_initialize(e){const t=e._key();if(this.eventManagers[t]){const{manager:r,promise:i}=this.eventManagers[t];return r?Promise.resolve(r):(z(i,"If manager is not set, promise should be"),i)}const n=this.initAndGetManager(e);return this.eventManagers[t]={promise:n},n.catch(()=>{delete this.eventManagers[t]}),n}async initAndGetManager(e){const t=await $a(e),n=new Ia(e);return t.register("authEvent",r=>(p(r?.authEvent,e,"invalid-auth-event"),{status:n.onEvent(r.authEvent)?"ACK":"ERROR"}),gapi.iframes.CROSS_ORIGIN_IFRAMES_FILTER),this.eventManagers[e._key()]={manager:n},this.iframes[e._key()]=t,n}_isIframeWebStorageSupported(e,t){this.iframes[e._key()].send(wt,{type:wt},r=>{const i=r?.[0]?.[wt];i!==void 0&&t(!!i),j(e,"internal-error")},gapi.iframes.CROSS_ORIGIN_IFRAMES_FILTER)}_originValidation(e){const t=e._key();return this.originValidationPromises[t]||(this.originValidationPromises[t]=Aa(e)),this.originValidationPromises[t]}get _shouldInitProactively(){return Ys()||Hs()||Ot()}}const to=eo;var ws="@firebase/auth",vs="1.13.6";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class so{constructor(e){this.auth=e,this.internalListeners=new Map}getUid(){return this.assertAuthConfigured(),this.auth.currentUser?.uid||null}async getToken(e){return this.assertAuthConfigured(),await this.auth._initializationPromise,this.auth.currentUser?{accessToken:await this.auth.currentUser.getIdToken(e)}:null}addAuthTokenListener(e){if(this.assertAuthConfigured(),this.internalListeners.has(e))return;const t=this.auth.onIdTokenChanged(n=>{e(n?.stsTokenManager.accessToken||null)});this.internalListeners.set(e,t),this.updateProactiveRefresh()}removeAuthTokenListener(e){this.assertAuthConfigured();const t=this.internalListeners.get(e);t&&(this.internalListeners.delete(e),t(),this.updateProactiveRefresh())}assertAuthConfigured(){p(this.auth._initializationPromise,"dependent-sdk-initialized-before-auth")}updateProactiveRefresh(){this.internalListeners.size>0?this.auth._startProactiveRefresh():this.auth._stopProactiveRefresh()}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function no(s){switch(s){case"Node":return"node";case"ReactNative":return"rn";case"Worker":return"webworker";case"Cordova":return"cordova";case"WebExtension":return"web-extension";default:return}}function ro(s){Ce(new ve("auth",(e,{options:t})=>{const n=e.getProvider("app").getImmediate(),r=e.getProvider("heartbeat"),i=e.getProvider("app-check-internal"),{apiKey:o,authDomain:l}=n.options;p(o&&!o.includes(":"),"invalid-api-key",{appName:n.name});const c={apiKey:o,authDomain:l,clientPlatform:s,apiHost:"identitytoolkit.googleapis.com",tokenApiHost:"securetoken.googleapis.com",apiScheme:"https",sdkClientVersion:Xs(s)},d=new Ri(n,r,i,c);return Ui(d,t),d},"PUBLIC").setInstantiationMode("EXPLICIT").setInstanceCreatedCallback((e,t,n)=>{e.getProvider("auth-internal").initialize()})),Ce(new ve("auth-internal",e=>{const t=it(e.getProvider("auth").getImmediate());return(n=>new so(n))(t)},"PRIVATE").setInstantiationMode("EXPLICIT")),ge(ws,vs,no(s)),ge(ws,vs,"esm2020")}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const io=300,ao=ks("authIdTokenMaxAge")||io;let ys=null;const oo=s=>async e=>{const t=e&&await e.getIdTokenResult(),n=t&&(new Date().getTime()-Date.parse(t.issuedAtTime))/1e3;if(n&&n>ao)return;const r=t?.token;ys!==r&&(ys=r,await fetch(s,{method:r?"POST":"DELETE",headers:r?{Authorization:`Bearer ${r}`}:{}}))};function lo(s=Vs()){const e=As(s,"auth");if(e.isInitialized())return e.getImmediate();const t=Gi(s,{popupRedirectResolver:to,persistence:[ha,ea,rn]}),n=ks("authTokenSyncURL");if(n&&typeof isSecureContext=="boolean"&&isSecureContext){const i=new URL(n,location.origin);if(location.origin===i.origin){const o=oo(i.toString());Ji(t,o,()=>o(t.currentUser)),qi(t,l=>o(l))}}const r=Mn("auth");return r&&Bi(t,`http://${r}`),t}function co(){return document.getElementsByTagName("head")?.[0]??document}Oi({loadJS(s){return new Promise((e,t)=>{const n=document.createElement("script");n.setAttribute("src",s),n.onload=e,n.onerror=r=>{const i=C("internal-error");i.customData=r,t(i)},n.type="text/javascript",n.charset="UTF-8",co().appendChild(n)})},gapiScript:"https://apis.google.com/js/api.js",recaptchaV2Script:"https://www.google.com/recaptcha/api.js",recaptchaEnterpriseScript:"https://www.google.com/recaptcha/enterprise.js?render="});ro("Browser");const uo="gen-lang-client-0442697818",ho="1:74472722540:web:387c1f13aed86ff1020849",po="AIzaSyBeRli5OSdJEy5OE2QL5FbcG-u47fOs6wc",mo="gen-lang-client-0442697818.firebaseapp.com",fo="gen-lang-client-0442697818.firebasestorage.app",go="74472722540",bo="",No="74472722540-gh3pinr7r4ng0kqljbcbv5o001pbrq32.apps.googleusercontent.com",wo="",vo={projectId:uo,appId:ho,apiKey:po,authDomain:mo,storageBucket:fo,messagingSenderId:go,measurementId:bo,oAuthClientId:No,recaptchaSiteKey:wo},yo=Xr().length===0?Cs(vo):Vs(),Ut=lo(yo),So=["https://www.googleapis.com/auth/drive","https://www.googleapis.com/auth/drive.file","https://www.googleapis.com/auth/drive.readonly","https://www.googleapis.com/auth/spreadsheets","https://www.googleapis.com/auth/spreadsheets.readonly"],Bt=new L;So.forEach(s=>Bt.addScope(s));Bt.setCustomParameters({prompt:"select_account"});let kt=!1,he=null;const xo=(s,e)=>Yi(Ut,async t=>{t?he?s&&s(t,he):kt||e&&e():(he=null,e&&e())}),Eo=async()=>{try{kt=!0;const s=await ba(Ut,Bt),e=L.credentialFromResult(s);if(!e?.accessToken)throw new Error("Gagal mendapatkan token akses Google dari Firebase Auth.");return he=e.accessToken,{user:s.user,accessToken:he}}catch(s){throw console.error("Sign in error:",s),s}finally{kt=!1}},_o=async()=>he,Io=async()=>{await Xi(Ut),he=null};async function xe(){const s=await _o();if(!s)throw new Error("Sesi Google belum terhubung atau token kadaluarsa. Silakan login kembali dengan akun Google Anda.");return s}const ko=async()=>{const s=await xe(),e=encodeURIComponent("mimeType='application/vnd.google-apps.spreadsheet' and trashed=false"),t=encodeURIComponent("files(id,name,webViewLink,modifiedTime)"),n=`https://www.googleapis.com/drive/v3/files?q=${e}&fields=${t}&pageSize=25&orderBy=modifiedTime desc`,r=await fetch(n,{headers:{Authorization:`Bearer ${s}`}});if(!r.ok){const o=await r.json().catch(()=>({}));throw new Error(o?.error?.message||`Gagal mengambil daftar spreadsheet (${r.status})`)}return(await r.json()).files||[]},To=async(s,e=["Inventaris Material","Riwayat Transaksi","Pengeluaran","Pelanggan & Piutang"])=>{const t=await xe(),n={properties:{title:s},sheets:e.map(o=>({properties:{title:o,gridProperties:{frozenRowCount:1}}}))},r=await fetch("https://sheets.googleapis.com/v4/spreadsheets",{method:"POST",headers:{Authorization:`Bearer ${t}`,"Content-Type":"application/json"},body:JSON.stringify(n)});if(!r.ok){const o=await r.json().catch(()=>({}));throw new Error(o?.error?.message||`Gagal membuat spreadsheet baru (${r.status})`)}const i=await r.json();return{spreadsheetId:i.spreadsheetId,spreadsheetUrl:i.spreadsheetUrl||`https://docs.google.com/spreadsheets/d/${i.spreadsheetId}/edit`}},oe=async(s,e,t)=>{const n=await xe(),r=encodeURIComponent(e),i=`https://sheets.googleapis.com/v4/spreadsheets/${s}/values/${r}?valueInputOption=USER_ENTERED`,o=await fetch(i,{method:"PUT",headers:{Authorization:`Bearer ${n}`,"Content-Type":"application/json"},body:JSON.stringify({range:e,majorDimension:"ROWS",values:t})});if(!o.ok){const l=await o.json().catch(()=>({}));throw new Error(l?.error?.message||`Gagal menulis data ke Sheet (${o.status})`)}return await o.json()},Do=async(s,e)=>{const t=await xe(),n=encodeURIComponent(e),r=`https://sheets.googleapis.com/v4/spreadsheets/${s}/values/${n}`,i=await fetch(r,{headers:{Authorization:`Bearer ${t}`}});if(!i.ok){const l=await i.json().catch(()=>({}));throw new Error(l?.error?.message||`Gagal membaca data dari Sheet (${i.status})`)}return(await i.json()).values||[]},Po=async s=>{const e=await xe(),t=`https://sheets.googleapis.com/v4/spreadsheets/${s}?fields=properties,sheets.properties`,n=await fetch(t,{headers:{Authorization:`Bearer ${e}`}});if(!n.ok){const r=await n.json().catch(()=>({}));throw new Error(r?.error?.message||`Gagal mengambil info spreadsheet (${n.status})`)}return await n.json()},Ao=async(s,e)=>{const t=await xe();if(!((await Po(s)).sheets||[]).some(o=>o.properties?.title===e)){const o={requests:[{addSheet:{properties:{title:e,gridProperties:{frozenRowCount:1}}}}]};(await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${s}:batchUpdate`,{method:"POST",headers:{Authorization:`Bearer ${t}`,"Content-Type":"application/json"},body:JSON.stringify(o)})).ok||console.warn(`Could not add sheet ${e}, might already exist or permission error.`)}},Co=async(s,e,t)=>{const{materials:n,transactions:r,expenses:i,customers:o,deposits:l,purchases:c,config:d}=s,m=new Date,g=m.toLocaleDateString("id-ID",{year:"numeric",month:"long",day:"numeric"}),w=t||`${d.name||"TB. ERINA"} - Database & Laporan (${g})`,f=["Ringkasan Toko","Inventaris Material","Riwayat Penjualan","Data Pelanggan & Piutang","Pengeluaran Toko","Beli Titip (Deposit)","Restock Kulakan"];let b=e,I="";if(b){I=`https://docs.google.com/spreadsheets/d/${b}/edit`;for(const u of f)await Ao(b,u)}else{const u=await To(w,f);b=u.spreadsheetId,I=u.spreadsheetUrl}const V=r.reduce((u,N)=>u+N.totalRevenue,0),E=r.reduce((u,N)=>u+N.totalCost,0),G=V-E,te=i.reduce((u,N)=>u+N.amount,0),me=G-te,se=n.reduce((u,N)=>u+N.stock*N.purchasePrice,0),ne=n.reduce((u,N)=>u+N.stock*N.sellingPrice,0),U=o.reduce((u,N)=>u+(N.debt||0),0),K=n.filter(u=>u.stock<=u.minStock).length,Be=[["RINGKASAN EKSEKUTIF KASIR & INVENTARIS TOKO BANGUNAN"],["Nama Toko",d.name||"TB. ERINA"],["Alamat",d.address||"-"],["No. Telepon / WA",d.phone||"-"],["Tanggal Sinkronisasi",m.toLocaleString("id-ID")],[""],["INDIKATOR KEUANGAN & BISNIS","NILAI (RP)","KETERANGAN"],["Total Omset Penjualan",V,`${r.length} Transaksi`],["Total HPP Penjualan",E,"Modal barang terjual"],["Laba Kotor",G,"Omset dikurangi HPP"],["Total Biaya Operasional",te,`${i.length} Catatan pengeluaran`],["Laba Bersih Toko",me,"Laba kotor dikurangi biaya operasional"],["Total Piutang Pelanggan",U,`${o.filter(u=>u.debt>0).length} Pelanggan belum lunas`],["Total Nilai Aset Stok (HPP)",se,`${n.length} Macam barang di gudang`],["Potensi Omset Stok (Harga Jual)",ne,"Nilai jual seluruh stok saat ini"],["Peringatan Stok Menipis",K,"Item berada di bawah batas minimum"]];await oe(b,"'Ringkasan Toko'!A1:C16",Be);const $e=["No","Kode Barang","Nama Material","Kategori","Stok Saat Ini","Satuan","Batas Min","Status Stok","Harga Beli / HPP (Rp)","Harga Jual (Rp)","Margin Keuntungan (Rp)","Persentase Margin","Total Nilai Aset (Rp)"],Ee=n.map((u,N)=>{const R=u.sellingPrice-u.purchasePrice,T=u.purchasePrice>0?`${(R/u.purchasePrice*100).toFixed(1)}%`:"0%",D=u.stock<=0?"HABIS":u.stock<=u.minStock?"MENIPIS":"AMAN";return[N+1,u.code,u.name,u.category,u.stock,u.unit,u.minStock,D,u.purchasePrice,u.sellingPrice,R,T,u.stock*u.purchasePrice]});await oe(b,"'Inventaris Material'!A1:M"+(Ee.length+1),[$e,...Ee]);const Fe=["No","No Faktur","Tanggal & Jam","Nama Pelanggan","No HP","Alamat Pengiriman","Metode Bayar","Total Omset (Rp)","Total HPP (Rp)","Laba Bersih (Rp)","Jumlah Item","Rincian Muatan Material","Plat Armada / Sopir"],_e=r.map((u,N)=>{const R=u.items.map(D=>`${D.name} (${D.quantity} ${D.unit})`).join("; "),T=[u.vehicleNumber,u.driverName].filter(Boolean).join(" - ")||"-";return[N+1,u.invoiceNumber,new Date(u.date).toLocaleString("id-ID"),u.customerName,u.customerPhone||"-",u.customerAddress||"-",u.paymentMethod,u.totalRevenue,u.totalCost,u.totalRevenue-u.totalCost,u.items.length,R,T]});await oe(b,"'Riwayat Penjualan'!A1:M"+(_e.length+1),[Fe,..._e]);const He=["No","Nama Pelanggan / Mandor","Nomor Telepon / WA","Alamat Proyek / Domisili","Sisa Piutang (Rp)","Status Pembayaran"],re=o.map((u,N)=>[N+1,u.name,u.phone||"-",u.address||"-",u.debt||0,u.debt>0?"MEMILIKI PIUTANG":"LUNAS"]);await oe(b,"'Data Pelanggan & Piutang'!A1:F"+(re.length+1),[He,...re]);const We=["No","Tanggal","Kategori Pengeluaran","Nominal (Rp)","Catatan / Keterangan"],Ie=i.map((u,N)=>[N+1,new Date(u.date).toLocaleDateString("id-ID"),u.category,u.amount,u.notes||"-"]);await oe(b,"'Pengeluaran Toko'!A1:E"+(Ie.length+1),[We,...Ie]);const lt=["No","No Faktur Ref","Tanggal","Nama Pelanggan","Daftar Barang Titip","Total Qty Titip","Qty Terambil","Status Titip"],ke=l.map((u,N)=>{const R=u.items.map(P=>`${P.name}: ${P.withdrawnQty}/${P.totalQty} ${P.unit}`).join("; "),T=u.items.reduce((P,ie)=>P+ie.totalQty,0),D=u.items.reduce((P,ie)=>P+ie.withdrawnQty,0);return[N+1,u.invoiceNumber,new Date(u.date).toLocaleDateString("id-ID"),u.customerName,R,T,D,u.status]});await oe(b,"'Beli Titip (Deposit)'!A1:H"+(ke.length+1),[lt,...ke]);const Te=["No","No PO","Tanggal","Nama Supplier","No HP Supplier","Metode Bayar","Status Bayar","Total Biaya (Rp)","Rincian Material"],k=c.map((u,N)=>{const R=u.items.map(T=>`${T.materialName} (${T.quantity} ${T.unit} @ ${T.purchasePrice})`).join("; ");return[N+1,u.poNumber,new Date(u.date).toLocaleDateString("id-ID"),u.supplierName,u.supplierPhone||"-",u.paymentMethod,u.paymentStatus,u.totalCost,R]});return await oe(b,"'Restock Kulakan'!A1:I"+(k.length+1),[Te,...k]),{spreadsheetId:b,spreadsheetUrl:I}},Vo=async(s,e="Inventaris Material")=>{const t=await Do(s,`'${e}'!A1:N1000`);if(!t||t.length<2)throw new Error(`Sheet '${e}' tidak memiliki data baris yang cukup.`);const n=t[0].map(f=>String(f).trim().toLowerCase()),r=n.findIndex(f=>f.includes("kode")),i=n.findIndex(f=>f.includes("nama")),o=n.findIndex(f=>f.includes("kategori")),l=n.findIndex(f=>f.includes("stok saat ini")||f.includes("stok")),c=n.findIndex(f=>f.includes("satuan")),d=n.findIndex(f=>f.includes("batas min")||f.includes("min")),m=n.findIndex(f=>f.includes("harga beli")||f.includes("hpp")),g=n.findIndex(f=>f.includes("harga jual")),w=[];for(let f=1;f<t.length;f++){const b=t[f];if(!b||b.length===0||!b[i>=0?i:2])continue;const I=String(b[i>=0?i:2]||"").trim();if(!I)continue;const V=String(b[r>=0?r:1]||`MAT-${Date.now()}-${f}`).trim(),E=String(b[o>=0?o:3]||"Material Dasar").trim(),G=Number(String(b[l>=0?l:4]).replace(/[^0-9.-]+/g,""))||0,te=String(b[c>=0?c:5]||"Pcs").trim(),me=Number(String(b[d>=0?d:6]).replace(/[^0-9.-]+/g,""))||5,se=Number(String(b[m>=0?m:8]).replace(/[^0-9.-]+/g,""))||0,ne=Number(String(b[g>=0?g:9]).replace(/[^0-9.-]+/g,""))||0;let U=!0,K;I?ne<0&&(U=!1,K="Harga jual tidak boleh negatif"):(U=!1,K="Nama barang kosong"),w.push({code:V,name:I,category:E,stock:G,minStock:me,unit:te,purchasePrice:se,sellingPrice:ne,isValid:U,validationError:K})}return w};function jo({materials:s,setMaterials:e,customers:t,transactions:n,expenses:r,deposits:i,purchases:o,config:l,setConfig:c}){const[d,m]=y.useState(null),[g,w]=y.useState(!1),[f,b]=y.useState(!1),[I,V]=y.useState(null),[E,G]=y.useState([]),[te,me]=y.useState(!1),[se,ne]=y.useState(()=>localStorage.getItem("tberina_last_sheet_id")||""),[U,K]=y.useState(""),[Be,$e]=y.useState(!1),[Ee,Fe]=y.useState(null),[_e,He]=y.useState(null),[re,We]=y.useState("new"),[Ie,lt]=y.useState(()=>{const h=new Date().toLocaleDateString("id-ID",{month:"short",year:"numeric"});return`${l.name||"TB. ERINA"} - Database & Laporan (${h})`}),[ke,Te]=y.useState(!1),[k,u]=y.useState(null),[N,R]=y.useState("Inventaris Material"),[T,D]=y.useState(!1),[P,ie]=y.useState(null),[$t,Ft]=y.useState(null);y.useEffect(()=>{const h=xo((_,B)=>{m(_),w(!0),V(null)},()=>{m(null),w(!1)});return()=>h()},[]),y.useEffect(()=>{g&&ct()},[g]);const ct=async()=>{me(!0);try{const h=await ko();G(h)}catch(h){console.error("Error fetching spreadsheets:",h)}finally{me(!1)}},mn=async()=>{b(!0),V(null);try{const h=await Eo();h&&(m(h.user),w(!0))}catch(h){console.error("Sign in failed:",h),V(h?.message||"Gagal login dengan akun Google. Pastikan pop-up diizinkan.")}finally{b(!1)}},fn=async()=>{await Io(),m(null),w(!1),G([])},gn=async()=>{$e(!0),He(null),Fe(null);try{const h={materials:s,transactions:n,expenses:r,customers:t,deposits:i,purchases:o,config:l},_=re==="existing"?U.trim()||se:void 0,B=await Co(h,_||void 0,Ie.trim()||void 0);Fe(B.spreadsheetUrl),ne(B.spreadsheetId),localStorage.setItem("tberina_last_sheet_id",B.spreadsheetId),await ct()}catch(h){console.error("Export failed:",h),He(h?.message||"Gagal mengekspor data ke Google Sheets.")}finally{$e(!1)}},bn=async()=>{Te(!0),ie(null),Ft(null),u(null);const h=U.trim()||se;if(!h){ie("Pilih spreadsheet dari daftar atau masukkan ID spreadsheet terlebih dahulu."),Te(!1);return}try{let _=h;if(h.includes("/d/")){const ae=h.match(/\/d\/([a-zA-Z0-9-_]+)/);ae&&ae[1]&&(_=ae[1])}const B=await Vo(_,N.trim()||"Inventaris Material");u(B)}catch(_){console.error("Preview error:",_),ie(_?.message||"Gagal membaca sheet. Pastikan nama tab sheet sesuai (contoh: Inventaris Material).")}finally{Te(!1)}},Nn=()=>{if(!k||k.length===0)return;const h=k.filter(ae=>ae.isValid);if(h.length===0){alert("Tidak ada data material yang valid untuk diimpor.");return}let _=0,B=0;e(ae=>{const De=[...ae];return h.forEach(S=>{const ut=De.findIndex(Ht=>Ht.code===S.code||Ht.name.toLowerCase()===S.name.toLowerCase());ut>=0?(De[ut]={...De[ut],code:S.code,name:S.name,category:S.category,stock:S.stock,minStock:S.minStock,unit:S.unit,purchasePrice:S.purchasePrice,sellingPrice:S.sellingPrice},_++):(De.push({id:`mat-${Date.now()}-${Math.random().toString(36).substr(2,5)}`,code:S.code,name:S.name,category:S.category,stock:S.stock,minStock:S.minStock,unit:S.unit,purchasePrice:S.purchasePrice,sellingPrice:S.sellingPrice}),B++)}),De}),D(!1),u(null),Ft(`Berhasil mengimpor! ${_} item diperbarui, ${B} item baru ditambahkan ke katalog.`)};return a.jsxDEV("div",{className:"p-4 md:p-8 max-w-7xl mx-auto space-y-6",children:[a.jsxDEV("div",{className:"bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 border border-emerald-700/40 rounded-2xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden",children:[a.jsxDEV("div",{className:"absolute right-0 top-0 translate-x-10 -translate-y-10 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:265,columnNumber:9},this),a.jsxDEV("div",{className:"flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10",children:[a.jsxDEV("div",{className:"space-y-2",children:[a.jsxDEV("div",{className:"inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-semibold tracking-wide",children:[a.jsxDEV(zt,{className:"w-3.5 h-3.5"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:270,columnNumber:15},this),"INTEGRASI RESMI GOOGLE SHEETS & GOOGLE DRIVE"]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:269,columnNumber:13},this),a.jsxDEV("h1",{className:"text-2xl md:text-3xl font-black tracking-tight text-white",children:"Sinkronisasi Cloud Google Sheets"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:273,columnNumber:13},this),a.jsxDEV("p",{className:"text-slate-300 text-sm md:text-base max-w-2xl leading-relaxed",children:"Ekspor seluruh data toko (stok material, riwayat transaksi, buku piutang, dan kulakan) ke Google Sheets. Anda juga dapat mengimpor pembaruan stok dan harga langsung dari spreadsheet."},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:276,columnNumber:13},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:268,columnNumber:11},this),a.jsxDEV("div",{className:"bg-slate-800/80 backdrop-blur-sm border border-slate-700 rounded-xl p-4 min-w-[280px]",children:g&&d?a.jsxDEV("div",{className:"space-y-3",children:[a.jsxDEV("div",{className:"flex items-center gap-3",children:[d.photoURL?a.jsxDEV("img",{src:d.photoURL,alt:d.displayName||"Google User",className:"w-10 h-10 rounded-full border border-emerald-500/50 shadow",referrerPolicy:"no-referrer"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:287,columnNumber:21},this):a.jsxDEV("div",{className:"w-10 h-10 rounded-full bg-emerald-600 flex items-center justify-center text-white font-bold",children:d.displayName?.[0]||"G"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:294,columnNumber:21},this),a.jsxDEV("div",{className:"overflow-hidden",children:[a.jsxDEV("div",{className:"text-sm font-bold text-white truncate",children:d.displayName||"Akun Google"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:299,columnNumber:21},this),a.jsxDEV("div",{className:"text-xs text-slate-400 truncate",children:d.email},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:302,columnNumber:21},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:298,columnNumber:19},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:285,columnNumber:17},this),a.jsxDEV("div",{className:"flex items-center justify-between pt-2 border-t border-slate-700 text-xs",children:[a.jsxDEV("span",{className:"flex items-center gap-1.5 text-emerald-400 font-medium",children:[a.jsxDEV("span",{className:"w-2 h-2 rounded-full bg-emerald-400 animate-pulse"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:310,columnNumber:21},this),"Terhubung"]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:309,columnNumber:19},this),a.jsxDEV("button",{id:"btn-google-signout",onClick:fn,className:"text-slate-400 hover:text-rose-400 transition-colors flex items-center gap-1",children:[a.jsxDEV(yn,{className:"w-3 h-3"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:318,columnNumber:21},this),"Keluar"]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:313,columnNumber:19},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:308,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:284,columnNumber:15},this):a.jsxDEV("div",{className:"space-y-3",children:[a.jsxDEV("p",{className:"text-xs text-slate-300 leading-tight",children:"Masuk dengan akun Google untuk mengaktifkan sinkronisasi otomatis ke Google Drive & Sheets Anda:"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:325,columnNumber:17},this),a.jsxDEV("button",{id:"btn-google-signin",onClick:mn,disabled:f,className:"w-full bg-white hover:bg-slate-100 text-slate-800 font-medium px-4 py-2.5 rounded-lg border border-slate-300 shadow-sm flex items-center justify-center gap-3 transition-all hover:shadow text-sm active:scale-[0.99] disabled:opacity-50",children:[a.jsxDEV("svg",{className:"w-4 h-4",viewBox:"0 0 24 24",children:[a.jsxDEV("path",{fill:"#4285F4",d:"M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:336,columnNumber:21},this),a.jsxDEV("path",{fill:"#34A853",d:"M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:340,columnNumber:21},this),a.jsxDEV("path",{fill:"#FBBC05",d:"M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:344,columnNumber:21},this),a.jsxDEV("path",{fill:"#EA4335",d:"M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:348,columnNumber:21},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:335,columnNumber:19},this),a.jsxDEV("span",{children:f?"Menghubungkan...":"Masuk dengan Google"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:353,columnNumber:19},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:329,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:324,columnNumber:15},this)},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:282,columnNumber:11},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:267,columnNumber:9},this),I&&a.jsxDEV("div",{className:"mt-4 p-3 bg-rose-500/20 border border-rose-500/40 rounded-lg text-rose-200 text-xs flex items-center gap-2",children:[a.jsxDEV(dt,{className:"w-4 h-4 shrink-0"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:362,columnNumber:13},this),a.jsxDEV("span",{children:I},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:363,columnNumber:13},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:361,columnNumber:11},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:264,columnNumber:7},this),a.jsxDEV("div",{className:"grid grid-cols-1 lg:grid-cols-12 gap-6",children:[a.jsxDEV("div",{className:"lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6",children:[a.jsxDEV("div",{className:"flex items-center justify-between border-b border-slate-100 pb-4",children:[a.jsxDEV("div",{className:"flex items-center gap-3",children:[a.jsxDEV("div",{className:"w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold",children:a.jsxDEV(Sn,{className:"w-5 h-5"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:376,columnNumber:17},this)},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:375,columnNumber:15},this),a.jsxDEV("div",{children:[a.jsxDEV("h2",{className:"text-lg font-bold text-slate-900",children:"Ekspor Toko ke Google Sheets"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:379,columnNumber:17},this),a.jsxDEV("p",{className:"text-xs text-slate-500",children:"Kirim seluruh inventaris, transaksi, dan laporan ke Drive"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:380,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:378,columnNumber:15},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:374,columnNumber:13},this),a.jsxDEV("span",{className:"text-xs px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 font-semibold",children:"7 Tab Lembar Kerja"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:383,columnNumber:13},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:373,columnNumber:11},this),a.jsxDEV("div",{className:"space-y-4",children:[a.jsxDEV("label",{className:"text-xs font-bold uppercase tracking-wider text-slate-500 block",children:"Pilihan Spreadsheet Tujuan:"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:390,columnNumber:13},this),a.jsxDEV("div",{className:"grid grid-cols-2 gap-3",children:[a.jsxDEV("button",{id:"btn-mode-new-sheet",type:"button",onClick:()=>We("new"),className:`p-3 rounded-xl border text-left transition-all ${re==="new"?"border-emerald-500 bg-emerald-50/50 ring-2 ring-emerald-500/20 text-emerald-950 font-semibold":"border-slate-200 hover:border-slate-300 text-slate-600"}`,children:[a.jsxDEV("div",{className:"text-sm",children:"Buat Spreadsheet Baru"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:404,columnNumber:17},this),a.jsxDEV("div",{className:"text-xs text-slate-500 mt-0.5 font-normal",children:"Buat file baru di Google Drive Anda"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:405,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:394,columnNumber:15},this),a.jsxDEV("button",{id:"btn-mode-existing-sheet",type:"button",onClick:()=>We("existing"),className:`p-3 rounded-xl border text-left transition-all ${re==="existing"?"border-emerald-500 bg-emerald-50/50 ring-2 ring-emerald-500/20 text-emerald-950 font-semibold":"border-slate-200 hover:border-slate-300 text-slate-600"}`,children:[a.jsxDEV("div",{className:"text-sm",children:"Perbarui Sheet Yang Ada"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:418,columnNumber:17},this),a.jsxDEV("div",{className:"text-xs text-slate-500 mt-0.5 font-normal",children:"Timpa tab pada file yang sudah ada"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:419,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:408,columnNumber:15},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:393,columnNumber:13},this),re==="new"?a.jsxDEV("div",{className:"space-y-1.5",children:[a.jsxDEV("label",{className:"text-xs font-semibold text-slate-700",children:"Judul Spreadsheet:"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:426,columnNumber:17},this),a.jsxDEV("input",{id:"input-new-sheet-title",type:"text",value:Ie,onChange:h=>lt(h.target.value),className:"w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500",placeholder:"Contoh: TB. ERINA - Database Toko"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:427,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:425,columnNumber:15},this):a.jsxDEV("div",{className:"space-y-3",children:[a.jsxDEV("div",{className:"space-y-1.5",children:[a.jsxDEV("div",{className:"flex items-center justify-between",children:[a.jsxDEV("label",{className:"text-xs font-semibold text-slate-700",children:"Pilih dari Google Drive Anda:"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:441,columnNumber:21},this),a.jsxDEV("button",{type:"button",onClick:ct,disabled:!g||te,className:"text-xs text-emerald-600 hover:text-emerald-700 flex items-center gap-1",children:[a.jsxDEV(ht,{className:`w-3 h-3 ${te?"animate-spin":""}`},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:448,columnNumber:23},this),"Segarkan Daftar"]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:442,columnNumber:21},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:440,columnNumber:19},this),a.jsxDEV("select",{id:"select-existing-sheet",value:se,onChange:h=>{ne(h.target.value),K(h.target.value)},disabled:!g||E.length===0,className:"w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white",children:[a.jsxDEV("option",{value:"",children:g?E.length===0?"--- Tidak ada spreadsheet ditemukan ---":"--- Pilih Spreadsheet ---":"--- Hubungkan akun Google terlebih dahulu ---"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:463,columnNumber:21},this),E.map(h=>a.jsxDEV("option",{value:h.id,children:[h.name," (",new Date(h.modifiedTime||"").toLocaleDateString("id-ID"),")"]},h.id,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:471,columnNumber:23},this))]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:453,columnNumber:19},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:439,columnNumber:17},this),a.jsxDEV("div",{className:"space-y-1.5",children:[a.jsxDEV("label",{className:"text-xs font-semibold text-slate-700",children:"Atau Tempel Tautan / ID Spreadsheet:"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:479,columnNumber:19},this),a.jsxDEV("input",{id:"input-custom-sheet-id",type:"text",value:U,onChange:h=>K(h.target.value),placeholder:"https://docs.google.com/spreadsheets/d/... atau Spreadsheet ID",className:"w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:480,columnNumber:19},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:478,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:438,columnNumber:15},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:389,columnNumber:11},this),a.jsxDEV("div",{className:"bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2",children:[a.jsxDEV("div",{className:"text-xs font-bold text-slate-700 flex items-center gap-2",children:[a.jsxDEV(xn,{className:"w-4 h-4 text-emerald-600"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:496,columnNumber:15},this),"Struktur Data yang Akan Diformat Rapi:"]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:495,columnNumber:13},this),a.jsxDEV("div",{className:"grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs text-slate-600 pt-1",children:[a.jsxDEV("div",{className:"flex items-center gap-1.5",children:[a.jsxDEV(fe,{className:"w-3.5 h-3.5 text-emerald-600 shrink-0"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:501,columnNumber:17},this),a.jsxDEV("span",{children:"Ringkasan Keuangan"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:502,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:500,columnNumber:15},this),a.jsxDEV("div",{className:"flex items-center gap-1.5",children:[a.jsxDEV(fe,{className:"w-3.5 h-3.5 text-emerald-600 shrink-0"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:505,columnNumber:17},this),a.jsxDEV("span",{children:["Inventaris (",s.length,")"]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:506,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:504,columnNumber:15},this),a.jsxDEV("div",{className:"flex items-center gap-1.5",children:[a.jsxDEV(fe,{className:"w-3.5 h-3.5 text-emerald-600 shrink-0"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:509,columnNumber:17},this),a.jsxDEV("span",{children:["Penjualan (",n.length,")"]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:510,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:508,columnNumber:15},this),a.jsxDEV("div",{className:"flex items-center gap-1.5",children:[a.jsxDEV(fe,{className:"w-3.5 h-3.5 text-emerald-600 shrink-0"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:513,columnNumber:17},this),a.jsxDEV("span",{children:["Pelanggan (",t.length,")"]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:514,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:512,columnNumber:15},this),a.jsxDEV("div",{className:"flex items-center gap-1.5",children:[a.jsxDEV(fe,{className:"w-3.5 h-3.5 text-emerald-600 shrink-0"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:517,columnNumber:17},this),a.jsxDEV("span",{children:["Pengeluaran (",r.length,")"]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:518,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:516,columnNumber:15},this),a.jsxDEV("div",{className:"flex items-center gap-1.5",children:[a.jsxDEV(fe,{className:"w-3.5 h-3.5 text-emerald-600 shrink-0"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:521,columnNumber:17},this),a.jsxDEV("span",{children:["Beli Titip (",i.length,")"]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:522,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:520,columnNumber:15},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:499,columnNumber:13},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:494,columnNumber:11},this),a.jsxDEV("button",{id:"btn-execute-sheets-export",onClick:gn,disabled:!g||Be,className:"w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold rounded-xl shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all active:scale-[0.99]",children:Be?a.jsxDEV(a.Fragment,{children:[a.jsxDEV(ht,{className:"w-4 h-4 animate-spin"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:536,columnNumber:17},this),a.jsxDEV("span",{children:"Sedang Memformat & Mengunggah ke Google Sheets..."},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:537,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:535,columnNumber:15},this):a.jsxDEV(a.Fragment,{children:[a.jsxDEV(zt,{className:"w-5 h-5"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:541,columnNumber:17},this),a.jsxDEV("span",{children:"Ekspor Seluruh Database Sekarang"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:542,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:540,columnNumber:15},this)},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:528,columnNumber:11},this),Ee&&a.jsxDEV(Wt.div,{initial:{opacity:0,y:10},animate:{opacity:1,y:0},className:"p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-3",children:[a.jsxDEV("div",{className:"flex items-center gap-2 text-emerald-800 font-bold text-sm",children:[a.jsxDEV(Kt,{className:"w-5 h-5 text-emerald-600 shrink-0"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:555,columnNumber:17},this),a.jsxDEV("span",{children:"Sinkronisasi Google Sheets Berhasil!"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:556,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:554,columnNumber:15},this),a.jsxDEV("p",{className:"text-xs text-emerald-700",children:"Data toko telah selesai ditulis ke spreadsheet Google Drive Anda dengan rapi beserta rumus dan format header."},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:558,columnNumber:15},this),a.jsxDEV("a",{id:"link-open-exported-sheet",href:Ee,target:"_blank",rel:"noopener noreferrer",className:"inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow transition-colors",children:[a.jsxDEV("span",{children:"Buka di Google Sheets"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:568,columnNumber:17},this),a.jsxDEV(qt,{className:"w-3.5 h-3.5"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:569,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:561,columnNumber:15},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:549,columnNumber:13},this),_e&&a.jsxDEV("div",{className:"p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs flex items-start gap-2",children:[a.jsxDEV(dt,{className:"w-4 h-4 text-rose-600 shrink-0 mt-0.5"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:577,columnNumber:15},this),a.jsxDEV("div",{children:[a.jsxDEV("span",{className:"font-bold",children:"Gagal Ekspor: "},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:579,columnNumber:17},this),_e]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:578,columnNumber:15},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:576,columnNumber:13},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:372,columnNumber:9},this),a.jsxDEV("div",{className:"lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6 flex flex-col justify-between",children:[a.jsxDEV("div",{className:"space-y-6",children:[a.jsxDEV("div",{className:"flex items-center justify-between border-b border-slate-100 pb-4",children:a.jsxDEV("div",{className:"flex items-center gap-3",children:[a.jsxDEV("div",{className:"w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold",children:a.jsxDEV(En,{className:"w-5 h-5"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:592,columnNumber:19},this)},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:591,columnNumber:17},this),a.jsxDEV("div",{children:[a.jsxDEV("h2",{className:"text-lg font-bold text-slate-900",children:"Impor Stok dari Sheet"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:595,columnNumber:19},this),a.jsxDEV("p",{className:"text-xs text-slate-500",children:"Tarik pembaruan harga & kuantitas"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:596,columnNumber:19},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:594,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:590,columnNumber:15},this)},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:589,columnNumber:13},this),a.jsxDEV("div",{className:"space-y-4",children:[a.jsxDEV("p",{className:"text-xs text-slate-600 leading-relaxed",children:["Anda dapat mengubah harga atau menambah stok di Google Sheets pada tab ",a.jsxDEV("strong",{children:"Inventaris Material"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:603,columnNumber:88},this),", kemudian menarik pembaruannya kembali ke aplikasi kasir ini."]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:602,columnNumber:15},this),a.jsxDEV("div",{className:"space-y-1.5",children:[a.jsxDEV("label",{className:"text-xs font-semibold text-slate-700",children:"Nama Tab Sheet yang Dibaca:"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:607,columnNumber:17},this),a.jsxDEV("input",{id:"input-import-sheet-name",type:"text",value:N,onChange:h=>R(h.target.value),className:"w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono",placeholder:"Inventaris Material"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:608,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:606,columnNumber:15},this),a.jsxDEV("button",{id:"btn-preview-import-sheet",onClick:bn,disabled:!g||ke,className:"w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-semibold rounded-xl text-sm flex items-center justify-center gap-2 transition-all",children:ke?a.jsxDEV(a.Fragment,{children:[a.jsxDEV(ht,{className:"w-4 h-4 animate-spin"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:626,columnNumber:21},this),a.jsxDEV("span",{children:"Membaca Data Sheet..."},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:627,columnNumber:21},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:625,columnNumber:19},this):a.jsxDEV(a.Fragment,{children:[a.jsxDEV(_n,{className:"w-4 h-4"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:631,columnNumber:21},this),a.jsxDEV("span",{children:"Pratinjau Data Impor"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:632,columnNumber:21},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:630,columnNumber:19},this)},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:618,columnNumber:15},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:601,columnNumber:13},this),P&&a.jsxDEV("div",{className:"p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs flex items-start gap-2",children:[a.jsxDEV(dt,{className:"w-4 h-4 text-rose-600 shrink-0 mt-0.5"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:641,columnNumber:17},this),a.jsxDEV("div",{children:P},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:642,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:640,columnNumber:15},this),$t&&a.jsxDEV("div",{className:"p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center gap-2",children:[a.jsxDEV(Kt,{className:"w-4 h-4 text-emerald-600 shrink-0"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:648,columnNumber:17},this),a.jsxDEV("div",{children:$t},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:649,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:647,columnNumber:15},this),k&&a.jsxDEV("div",{className:"border border-blue-200 bg-blue-50/50 rounded-xl p-4 space-y-3",children:[a.jsxDEV("div",{className:"flex items-center justify-between text-xs",children:[a.jsxDEV("span",{className:"font-bold text-blue-900",children:["Ditemukan ",k.length," Baris Material"]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:657,columnNumber:19},this),a.jsxDEV("span",{className:"text-blue-700",children:[k.filter(h=>h.isValid).length," Valid"]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:660,columnNumber:19},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:656,columnNumber:17},this),a.jsxDEV("div",{className:"max-h-48 overflow-y-auto space-y-1.5 pr-1 text-xs",children:[k.slice(0,8).map((h,_)=>a.jsxDEV("div",{className:"p-2 bg-white rounded-lg border border-slate-200 flex items-center justify-between",children:[a.jsxDEV("div",{className:"truncate mr-2",children:[a.jsxDEV("div",{className:"font-semibold text-slate-800 truncate",children:h.name},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:669,columnNumber:25},this),a.jsxDEV("div",{className:"text-[11px] text-slate-500",children:[h.code," • ",h.category]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:670,columnNumber:25},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:668,columnNumber:23},this),a.jsxDEV("div",{className:"text-right shrink-0",children:[a.jsxDEV("div",{className:"font-bold text-slate-900",children:[h.stock," ",h.unit]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:673,columnNumber:25},this),a.jsxDEV("div",{className:"text-[11px] text-emerald-600",children:wn(h.sellingPrice)},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:674,columnNumber:25},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:672,columnNumber:23},this)]},_,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:667,columnNumber:21},this)),k.length>8&&a.jsxDEV("div",{className:"text-center text-[11px] text-slate-500 py-1",children:["+ ",k.length-8," material lainnya..."]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:679,columnNumber:21},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:665,columnNumber:17},this),a.jsxDEV("button",{id:"btn-confirm-import-trigger",onClick:()=>D(!0),className:"w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-xs flex items-center justify-center gap-2 shadow",children:[a.jsxDEV(In,{className:"w-3.5 h-3.5"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:690,columnNumber:19},this),a.jsxDEV("span",{children:"Terapkan Pembaruan ke Kasir"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:691,columnNumber:19},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:685,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:655,columnNumber:15},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:588,columnNumber:11},this),a.jsxDEV("div",{className:"pt-4 border-t border-slate-100",children:[a.jsxDEV("div",{className:"text-xs font-semibold text-slate-500 mb-2 flex items-center justify-between",children:[a.jsxDEV("span",{children:"Spreadsheet Anda di Drive:"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:700,columnNumber:15},this),a.jsxDEV("span",{className:"text-[11px] text-slate-400",children:[E.length," Ditemukan"]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:701,columnNumber:15},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:699,columnNumber:13},this),a.jsxDEV("div",{className:"space-y-1 max-h-36 overflow-y-auto pr-1",children:E.slice(0,4).map(h=>a.jsxDEV("div",{className:"flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 text-xs",children:[a.jsxDEV("span",{className:"truncate text-slate-700 mr-2 font-medium",children:h.name},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:706,columnNumber:19},this),a.jsxDEV("a",{href:`https://docs.google.com/spreadsheets/d/${h.id}/edit`,target:"_blank",rel:"noopener noreferrer",className:"text-emerald-600 hover:text-emerald-700 p-1",title:"Buka Spreadsheet",children:a.jsxDEV(qt,{className:"w-3.5 h-3.5"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:714,columnNumber:21},this)},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:707,columnNumber:19},this)]},h.id,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:705,columnNumber:17},this))},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:703,columnNumber:13},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:698,columnNumber:11},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:587,columnNumber:9},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:369,columnNumber:7},this),a.jsxDEV(vn,{children:T&&a.jsxDEV("div",{className:"fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4",children:a.jsxDEV(Wt.div,{initial:{scale:.95,opacity:0},animate:{scale:1,opacity:1},exit:{scale:.95,opacity:0},className:"bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl border border-slate-200",children:[a.jsxDEV("div",{className:"flex items-center gap-3 text-amber-600",children:[a.jsxDEV("div",{className:"w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center",children:a.jsxDEV(kn,{className:"w-6 h-6 text-amber-600"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:735,columnNumber:19},this)},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:734,columnNumber:17},this),a.jsxDEV("div",{children:[a.jsxDEV("h3",{className:"font-bold text-slate-900 text-lg",children:"Konfirmasi Impor Data"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:738,columnNumber:19},this),a.jsxDEV("p",{className:"text-xs text-slate-500",children:"Pembaruan stok & harga material lokal"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:739,columnNumber:19},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:737,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:733,columnNumber:15},this),a.jsxDEV("p",{className:"text-xs text-slate-600 leading-relaxed",children:["Anda akan memperbarui katalog material kasir TB. ERINA dengan data dari Google Sheet ",a.jsxDEV("strong",{children:['"',N,'"']},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:744,columnNumber:102},this),". Barang dengan kode atau nama yang cocok akan diperbarui stok, harga beli (HPP), dan harga jualnya."]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:743,columnNumber:15},this),a.jsxDEV("div",{className:"bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800 space-y-1",children:[a.jsxDEV("div",{className:"font-bold flex items-center gap-1.5",children:[a.jsxDEV(Tn,{className:"w-3.5 h-3.5 text-amber-600"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:750,columnNumber:19},this),"Peringatan Perubahan Data"]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:749,columnNumber:17},this),a.jsxDEV("div",{children:["Jumlah item yang akan diproses: ",a.jsxDEV("strong",{children:[k?.filter(h=>h.isValid).length," item"]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:753,columnNumber:54},this),"."]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:753,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:748,columnNumber:15},this),a.jsxDEV("div",{className:"flex items-center justify-end gap-3 pt-2",children:[a.jsxDEV("button",{id:"btn-cancel-import-modal",onClick:()=>D(!1),className:"px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-xl text-xs font-semibold text-slate-700",children:"Batal"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:757,columnNumber:17},this),a.jsxDEV("button",{id:"btn-confirm-apply-import-modal",onClick:Nn,className:"px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow",children:"Ya, Terapkan ke Kasir"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:764,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:756,columnNumber:15},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:727,columnNumber:13},this)},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:726,columnNumber:11},this)},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:724,columnNumber:7},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:262,columnNumber:5},this)}export{jo as default};
