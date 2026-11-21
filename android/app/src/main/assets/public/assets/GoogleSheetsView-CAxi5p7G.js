import{j as a,m as Kt,t as Sn,A as xn}from"./index-IkLQyjEB.js";import{a as y,e as qt,m as En,Z as ht,aB as In,a7 as pt,J as _n,n as me,a5 as Jt,aC as Yt,aD as kn,E as Tn,aE as Dn,G as Pn,j as An}from"./vendor-icons-CfxfhWCO.js";import"./vendor-charts--qJCTtH3.js";import"./vendor-motion-BuCsX2zL.js";/**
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
 */const Cn=()=>{};var Xt={};/**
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
 */const Es=function(s){const e=[];let t=0;for(let n=0;n<s.length;n++){let r=s.charCodeAt(n);r<128?e[t++]=r:r<2048?(e[t++]=r>>6|192,e[t++]=r&63|128):(r&64512)===55296&&n+1<s.length&&(s.charCodeAt(n+1)&64512)===56320?(r=65536+((r&1023)<<10)+(s.charCodeAt(++n)&1023),e[t++]=r>>18|240,e[t++]=r>>12&63|128,e[t++]=r>>6&63|128,e[t++]=r&63|128):(e[t++]=r>>12|224,e[t++]=r>>6&63|128,e[t++]=r&63|128)}return e},Vn=function(s){const e=[];let t=0,n=0;for(;t<s.length;){const r=s[t++];if(r<128)e[n++]=String.fromCharCode(r);else if(r>191&&r<224){const i=s[t++];e[n++]=String.fromCharCode((r&31)<<6|i&63)}else if(r>239&&r<365){const i=s[t++],o=s[t++],l=s[t++],c=((r&7)<<18|(i&63)<<12|(o&63)<<6|l&63)-65536;e[n++]=String.fromCharCode(55296+(c>>10)),e[n++]=String.fromCharCode(56320+(c&1023))}else{const i=s[t++],o=s[t++];e[n++]=String.fromCharCode((r&15)<<12|(i&63)<<6|o&63)}}return e.join("")},Is={byteToCharMap_:null,charToByteMap_:null,byteToCharMapWebSafe_:null,charToByteMapWebSafe_:null,ENCODED_VALS_BASE:"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",get ENCODED_VALS(){return this.ENCODED_VALS_BASE+"+/="},get ENCODED_VALS_WEBSAFE(){return this.ENCODED_VALS_BASE+"-_."},HAS_NATIVE_SUPPORT:typeof atob=="function",encodeByteArray(s,e){if(!Array.isArray(s))throw Error("encodeByteArray takes an array as a parameter");this.init_();const t=e?this.byteToCharMapWebSafe_:this.byteToCharMap_,n=[];for(let r=0;r<s.length;r+=3){const i=s[r],o=r+1<s.length,l=o?s[r+1]:0,c=r+2<s.length,d=c?s[r+2]:0,m=i>>2,g=(i&3)<<4|l>>4;let w=(l&15)<<2|d>>6,f=d&63;c||(f=64,o||(w=64)),n.push(t[m],t[g],t[w],t[f])}return n.join("")},encodeString(s,e){return this.HAS_NATIVE_SUPPORT&&!e?btoa(s):this.encodeByteArray(Es(s),e)},decodeString(s,e){return this.HAS_NATIVE_SUPPORT&&!e?atob(s):Vn(this.decodeStringToByteArray(s,e))},decodeStringToByteArray(s,e){this.init_();const t=e?this.charToByteMapWebSafe_:this.charToByteMap_,n=[];for(let r=0;r<s.length;){const i=t[s.charAt(r++)],l=r<s.length?t[s.charAt(r)]:0;++r;const d=r<s.length?t[s.charAt(r)]:64;++r;const g=r<s.length?t[s.charAt(r)]:64;if(++r,i==null||l==null||d==null||g==null)throw new Rn;const w=i<<2|l>>4;if(n.push(w),d!==64){const f=l<<4&240|d>>2;if(n.push(f),g!==64){const N=d<<6&192|g;n.push(N)}}}return n},init_(){if(!this.byteToCharMap_){this.byteToCharMap_={},this.charToByteMap_={},this.byteToCharMapWebSafe_={},this.charToByteMapWebSafe_={};for(let s=0;s<this.ENCODED_VALS.length;s++)this.byteToCharMap_[s]=this.ENCODED_VALS.charAt(s),this.charToByteMap_[this.byteToCharMap_[s]]=s,this.byteToCharMapWebSafe_[s]=this.ENCODED_VALS_WEBSAFE.charAt(s),this.charToByteMapWebSafe_[this.byteToCharMapWebSafe_[s]]=s,s>=this.ENCODED_VALS_BASE.length&&(this.charToByteMap_[this.ENCODED_VALS_WEBSAFE.charAt(s)]=s,this.charToByteMapWebSafe_[this.ENCODED_VALS.charAt(s)]=s)}}};class Rn extends Error{constructor(){super(...arguments),this.name="DecodeBase64StringError"}}const On=function(s){const e=Es(s);return Is.encodeByteArray(e,!0)},_s=function(s){return On(s).replace(/\./g,"")},ks=function(s){try{return Is.decodeString(s,!0)}catch(e){console.error("base64Decode failed: ",e)}return null};/**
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
 */function Ln(){if(typeof self<"u")return self;if(typeof window<"u")return window;if(typeof global<"u")return global;throw new Error("Unable to locate global object.")}/**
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
 */const Mn=()=>Ln().__FIREBASE_DEFAULTS__,jn=()=>{if(typeof process>"u"||typeof Xt>"u")return;const s=Xt.__FIREBASE_DEFAULTS__;if(s)return JSON.parse(s)},Gn=()=>{if(typeof document>"u")return;let s;try{s=document.cookie.match(/__FIREBASE_DEFAULTS__=([^;]+)/)}catch{return}const e=s&&ks(s[1]);return e&&JSON.parse(e)},Dt=()=>{try{return Cn()||Mn()||jn()||Gn()}catch(s){console.info(`Unable to get __FIREBASE_DEFAULTS__ due to: ${s}`);return}},Un=s=>Dt()?.emulatorHosts?.[s],Ts=()=>Dt()?.config,Ds=s=>Dt()?.[`_${s}`];/**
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
 */class Bn{constructor(){this.reject=()=>{},this.resolve=()=>{},this.promise=new Promise((e,t)=>{this.resolve=e,this.reject=t})}wrapCallback(e){return(t,n)=>{t?this.reject(t):this.resolve(n),typeof e=="function"&&(this.promise.catch(()=>{}),e.length===1?e(t):e(t,n))}}}/**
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
 */function E(){return typeof navigator<"u"&&typeof navigator.userAgent=="string"?navigator.userAgent:""}function $n(){return typeof window<"u"&&!!(window.cordova||window.phonegap||window.PhoneGap)&&/ios|iphone|ipod|ipad|android|blackberry|iemobile/i.test(E())}function Fn(){return typeof navigator<"u"&&navigator.userAgent==="Cloudflare-Workers"}function Hn(){const s=typeof chrome=="object"?chrome.runtime:typeof browser=="object"?browser.runtime:void 0;return typeof s=="object"&&s.id!==void 0}function zn(){return typeof navigator=="object"&&navigator.product==="ReactNative"}function Wn(){const s=E();return s.indexOf("MSIE ")>=0||s.indexOf("Trident/")>=0}function Kn(){try{return typeof indexedDB=="object"}catch{return!1}}function qn(){return new Promise((s,e)=>{try{let t=!0;const n="validate-browser-context-for-indexeddb-analytics-module",r=self.indexedDB.open(n);r.onsuccess=()=>{r.result.close(),t||self.indexedDB.deleteDatabase(n),s(!0)},r.onupgradeneeded=()=>{t=!1},r.onerror=()=>{e(r.error?.message||"")}}catch(t){e(t)}})}/**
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
 */const Jn="FirebaseError";class Z extends Error{constructor(e,t,n){super(t),this.code=e,this.customData=n,this.name=Jn,Object.setPrototypeOf(this,Z.prototype),Error.captureStackTrace&&Error.captureStackTrace(this,Oe.prototype.create)}}class Oe{constructor(e,t,n){this.service=e,this.serviceName=t,this.errors=n}create(e,...t){const n=t[0]||{},r=`${this.service}/${e}`,i=this.errors[e],o=i?Yn(i,n):"Error",l=`${this.serviceName}: ${o} (${r}).`;return new Z(r,l,n)}}function Yn(s,e){try{let t=0,n="";for(;t<s.length;){const r=s.indexOf("{$",t);if(r===-1){n+=s.substring(t);break}const i=s.indexOf("}",r+2);if(i===-1){n+=s.substring(t);break}const o=s.substring(r+2,i),l=e[o];n+=s.substring(t,r)+(l!=null?String(l):`<${o}?>`),t=i+1}return n}catch{return s}}function Xn(s){for(const e in s)if(Object.prototype.hasOwnProperty.call(s,e))return!1;return!0}function Ne(s,e){if(s===e)return!0;const t=Object.keys(s),n=Object.keys(e);for(const r of t){if(!n.includes(r))return!1;const i=s[r],o=e[r];if(Qt(i)&&Qt(o)){if(!Ne(i,o))return!1}else if(i!==o)return!1}for(const r of n)if(!t.includes(r))return!1;return!0}function Qt(s){return s!==null&&typeof s=="object"}/**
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
 */function Le(s){const e=[];for(const[t,n]of Object.entries(s))Array.isArray(n)?n.forEach(r=>{e.push(encodeURIComponent(t)+"="+encodeURIComponent(r))}):e.push(encodeURIComponent(t)+"="+encodeURIComponent(n));return e.length?"&"+e.join("&"):""}function Qn(s,e){const t=new Zn(s,e);return t.subscribe.bind(t)}class Zn{constructor(e,t){this.observers=[],this.unsubscribes=[],this.observerCount=0,this.task=Promise.resolve(),this.finalized=!1,this.onNoObservers=t,this.task.then(()=>{e(this)}).catch(n=>{this.error(n)})}next(e){this.forEachObserver(t=>{t.next(e)})}error(e){this.forEachObserver(t=>{t.error(e)}),this.close(e)}complete(){this.forEachObserver(e=>{e.complete()}),this.close()}subscribe(e,t,n){let r;if(e===void 0&&t===void 0&&n===void 0)throw new Error("Missing Observer.");er(e,["next","error","complete"])?r=e:r={next:e,error:t,complete:n},r.next===void 0&&(r.next=mt),r.error===void 0&&(r.error=mt),r.complete===void 0&&(r.complete=mt);const i=this.unsubscribeOne.bind(this,this.observers.length);return this.finalized&&this.task.then(()=>{try{this.finalError?r.error(this.finalError):r.complete()}catch{}}),this.observers.push(r),i}unsubscribeOne(e){this.observers===void 0||this.observers[e]===void 0||(delete this.observers[e],this.observerCount-=1,this.observerCount===0&&this.onNoObservers!==void 0&&this.onNoObservers(this))}forEachObserver(e){if(!this.finalized)for(let t=0;t<this.observers.length;t++)this.sendOne(t,e)}sendOne(e,t){this.task.then(()=>{if(this.observers!==void 0&&this.observers[e]!==void 0)try{t(this.observers[e])}catch(n){typeof console<"u"&&console.error&&console.error(n)}})}close(e){this.finalized||(this.finalized=!0,e!==void 0&&(this.finalError=e),this.task.then(()=>{this.observers=void 0,this.onNoObservers=void 0}))}}function er(s,e){if(typeof s!="object"||s===null)return!1;for(const t of e)if(t in s&&typeof s[t]=="function")return!0;return!1}function mt(){}/**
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
 */function Pt(s){try{return(s.startsWith("http://")||s.startsWith("https://")?new URL(s).hostname:s).endsWith(".cloudworkstations.dev")}catch{return!1}}async function tr(s){return(await fetch(s,{credentials:"include"})).ok}class we{constructor(e,t,n){this.name=e,this.instanceFactory=t,this.type=n,this.multipleInstances=!1,this.serviceProps={},this.instantiationMode="LAZY",this.onInstanceCreated=null}setInstantiationMode(e){return this.instantiationMode=e,this}setMultipleInstances(e){return this.multipleInstances=e,this}setServiceProps(e){return this.serviceProps=e,this}setInstanceCreatedCallback(e){return this.onInstanceCreated=e,this}}/**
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
 */const ae="[DEFAULT]";/**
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
 */class sr{constructor(e,t){this.name=e,this.container=t,this.component=null,this.instances=new Map,this.instancesDeferred=new Map,this.instancesOptions=new Map,this.onInitCallbacks=new Map}get(e){const t=this.normalizeInstanceIdentifier(e);if(!this.instancesDeferred.has(t)){const n=new Bn;if(this.instancesDeferred.set(t,n),this.isInitialized(t)||this.shouldAutoInitialize())try{const r=this.getOrInitializeService({instanceIdentifier:t});r&&n.resolve(r)}catch{}}return this.instancesDeferred.get(t).promise}getImmediate(e){const t=this.normalizeInstanceIdentifier(e?.identifier),n=e?.optional??!1;if(this.isInitialized(t)||this.shouldAutoInitialize())try{return this.getOrInitializeService({instanceIdentifier:t})}catch(r){if(n)return null;throw r}else{if(n)return null;throw Error(`Service ${this.name} is not available`)}}getComponent(){return this.component}setComponent(e){if(e.name!==this.name)throw Error(`Mismatching Component ${e.name} for Provider ${this.name}.`);if(this.component)throw Error(`Component for ${this.name} has already been provided`);if(this.component=e,!!this.shouldAutoInitialize()){if(rr(e))try{this.getOrInitializeService({instanceIdentifier:ae})}catch{}for(const[t,n]of this.instancesDeferred.entries()){const r=this.normalizeInstanceIdentifier(t);try{const i=this.getOrInitializeService({instanceIdentifier:r});n.resolve(i)}catch{}}}}clearInstance(e=ae){this.instancesDeferred.delete(e),this.instancesOptions.delete(e),this.instances.delete(e)}async delete(){const e=Array.from(this.instances.values());await Promise.all([...e.filter(t=>"INTERNAL"in t).map(t=>t.INTERNAL.delete()),...e.filter(t=>"_delete"in t).map(t=>t._delete())])}isComponentSet(){return this.component!=null}isInitialized(e=ae){return this.instances.has(e)}getOptions(e=ae){return this.instancesOptions.get(e)||{}}initialize(e={}){const{options:t={}}=e,n=this.normalizeInstanceIdentifier(e.instanceIdentifier);if(this.isInitialized(n))throw Error(`${this.name}(${n}) has already been initialized`);if(!this.isComponentSet())throw Error(`Component ${this.name} has not been registered yet`);const r=this.getOrInitializeService({instanceIdentifier:n,options:t});for(const[i,o]of this.instancesDeferred.entries()){const l=this.normalizeInstanceIdentifier(i);n===l&&o.resolve(r)}return r}onInit(e,t){const n=this.normalizeInstanceIdentifier(t),r=this.onInitCallbacks.get(n)??new Set;r.add(e),this.onInitCallbacks.set(n,r);const i=this.instances.get(n);return i&&e(i,n),()=>{r.delete(e)}}invokeOnInitCallbacks(e,t){const n=this.onInitCallbacks.get(t);if(n)for(const r of n)try{r(e,t)}catch{}}getOrInitializeService({instanceIdentifier:e,options:t={}}){let n=this.instances.get(e);if(!n&&this.component&&(n=this.component.instanceFactory(this.container,{instanceIdentifier:nr(e),options:t}),this.instances.set(e,n),this.instancesOptions.set(e,t),this.invokeOnInitCallbacks(n,e),this.component.onInstanceCreated))try{this.component.onInstanceCreated(this.container,e,n)}catch{}return n||null}normalizeInstanceIdentifier(e=ae){return this.component?this.component.multipleInstances?e:ae:e}shouldAutoInitialize(){return!!this.component&&this.component.instantiationMode!=="EXPLICIT"}}function nr(s){return s===ae?void 0:s}function rr(s){return s.instantiationMode==="EAGER"}/**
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
 */class ir{constructor(e){this.name=e,this.providers=new Map}addComponent(e){const t=this.getProvider(e.name);if(t.isComponentSet())throw new Error(`Component ${e.name} has already been registered with ${this.name}`);t.setComponent(e)}addOrOverwriteComponent(e){this.getProvider(e.name).isComponentSet()&&this.providers.delete(e.name),this.addComponent(e)}getProvider(e){if(this.providers.has(e))return this.providers.get(e);const t=new sr(e,this);return this.providers.set(e,t),t}getProviders(){return Array.from(this.providers.values())}}/**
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
 */var v;(function(s){s[s.DEBUG=0]="DEBUG",s[s.VERBOSE=1]="VERBOSE",s[s.INFO=2]="INFO",s[s.WARN=3]="WARN",s[s.ERROR=4]="ERROR",s[s.SILENT=5]="SILENT"})(v||(v={}));const ar={debug:v.DEBUG,verbose:v.VERBOSE,info:v.INFO,warn:v.WARN,error:v.ERROR,silent:v.SILENT},or=v.INFO,lr={[v.DEBUG]:"log",[v.VERBOSE]:"log",[v.INFO]:"info",[v.WARN]:"warn",[v.ERROR]:"error"},cr=(s,e,...t)=>{if(e<s.logLevel)return;const n=new Date().toISOString(),r=lr[e];if(r)console[r](`[${n}]  ${s.name}:`,...t);else throw new Error(`Attempted to log a message with an invalid logType (value: ${e})`)};class Ps{constructor(e){this.name=e,this._logLevel=or,this._logHandler=cr,this._userLogHandler=null}get logLevel(){return this._logLevel}set logLevel(e){if(!(e in v))throw new TypeError(`Invalid value "${e}" assigned to \`logLevel\``);this._logLevel=e}setLogLevel(e){this._logLevel=typeof e=="string"?ar[e]:e}get logHandler(){return this._logHandler}set logHandler(e){if(typeof e!="function")throw new TypeError("Value assigned to `logHandler` must be a function");this._logHandler=e}get userLogHandler(){return this._userLogHandler}set userLogHandler(e){this._userLogHandler=e}debug(...e){this._userLogHandler&&this._userLogHandler(this,v.DEBUG,...e),this._logHandler(this,v.DEBUG,...e)}log(...e){this._userLogHandler&&this._userLogHandler(this,v.VERBOSE,...e),this._logHandler(this,v.VERBOSE,...e)}info(...e){this._userLogHandler&&this._userLogHandler(this,v.INFO,...e),this._logHandler(this,v.INFO,...e)}warn(...e){this._userLogHandler&&this._userLogHandler(this,v.WARN,...e),this._logHandler(this,v.WARN,...e)}error(...e){this._userLogHandler&&this._userLogHandler(this,v.ERROR,...e),this._logHandler(this,v.ERROR,...e)}}const ur=(s,e)=>e.some(t=>s instanceof t);let Zt,es;function dr(){return Zt||(Zt=[IDBDatabase,IDBObjectStore,IDBIndex,IDBCursor,IDBTransaction])}function hr(){return es||(es=[IDBCursor.prototype.advance,IDBCursor.prototype.continue,IDBCursor.prototype.continuePrimaryKey])}const As=new WeakMap,yt=new WeakMap,Cs=new WeakMap,ft=new WeakMap,At=new WeakMap;function pr(s){const e=new Promise((t,n)=>{const r=()=>{s.removeEventListener("success",i),s.removeEventListener("error",o)},i=()=>{t(Q(s.result)),r()},o=()=>{n(s.error),r()};s.addEventListener("success",i),s.addEventListener("error",o)});return e.then(t=>{t instanceof IDBCursor&&As.set(t,s)}).catch(()=>{}),At.set(e,s),e}function mr(s){if(yt.has(s))return;const e=new Promise((t,n)=>{const r=()=>{s.removeEventListener("complete",i),s.removeEventListener("error",o),s.removeEventListener("abort",o)},i=()=>{t(),r()},o=()=>{n(s.error||new DOMException("AbortError","AbortError")),r()};s.addEventListener("complete",i),s.addEventListener("error",o),s.addEventListener("abort",o)});yt.set(s,e)}let St={get(s,e,t){if(s instanceof IDBTransaction){if(e==="done")return yt.get(s);if(e==="objectStoreNames")return s.objectStoreNames||Cs.get(s);if(e==="store")return t.objectStoreNames[1]?void 0:t.objectStore(t.objectStoreNames[0])}return Q(s[e])},set(s,e,t){return s[e]=t,!0},has(s,e){return s instanceof IDBTransaction&&(e==="done"||e==="store")?!0:e in s}};function fr(s){St=s(St)}function gr(s){return s===IDBDatabase.prototype.transaction&&!("objectStoreNames"in IDBTransaction.prototype)?function(e,...t){const n=s.call(gt(this),e,...t);return Cs.set(n,e.sort?e.sort():[e]),Q(n)}:hr().includes(s)?function(...e){return s.apply(gt(this),e),Q(As.get(this))}:function(...e){return Q(s.apply(gt(this),e))}}function br(s){return typeof s=="function"?gr(s):(s instanceof IDBTransaction&&mr(s),ur(s,dr())?new Proxy(s,St):s)}function Q(s){if(s instanceof IDBRequest)return pr(s);if(ft.has(s))return ft.get(s);const e=br(s);return e!==s&&(ft.set(s,e),At.set(e,s)),e}const gt=s=>At.get(s);function Nr(s,e,{blocked:t,upgrade:n,blocking:r,terminated:i}={}){const o=indexedDB.open(s,e),l=Q(o);return n&&o.addEventListener("upgradeneeded",c=>{n(Q(o.result),c.oldVersion,c.newVersion,Q(o.transaction),c)}),t&&o.addEventListener("blocked",c=>t(c.oldVersion,c.newVersion,c)),l.then(c=>{i&&c.addEventListener("close",()=>i()),r&&c.addEventListener("versionchange",d=>r(d.oldVersion,d.newVersion,d))}).catch(()=>{}),l}const wr=["get","getKey","getAll","getAllKeys","count"],vr=["put","add","delete","clear"],bt=new Map;function ts(s,e){if(!(s instanceof IDBDatabase&&!(e in s)&&typeof e=="string"))return;if(bt.get(e))return bt.get(e);const t=e.replace(/FromIndex$/,""),n=e!==t,r=vr.includes(t);if(!(t in(n?IDBIndex:IDBObjectStore).prototype)||!(r||wr.includes(t)))return;const i=async function(o,...l){const c=this.transaction(o,r?"readwrite":"readonly");let d=c.store;return n&&(d=d.index(l.shift())),(await Promise.all([d[t](...l),r&&c.done]))[0]};return bt.set(e,i),i}fr(s=>({...s,get:(e,t,n)=>ts(e,t)||s.get(e,t,n),has:(e,t)=>!!ts(e,t)||s.has(e,t)}));/**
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
 */class yr{constructor(e){this.container=e}getPlatformInfoString(){return this.container.getProviders().map(t=>{if(Sr(t)){const n=t.getImmediate();return`${n.library}/${n.version}`}else return null}).filter(t=>t).join(" ")}}function Sr(s){return s.getComponent()?.type==="VERSION"}const xt="@firebase/app",ss="0.16.2";/**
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
 */const z=new Ps("@firebase/app"),xr="@firebase/app-compat",Er="@firebase/analytics-compat",Ir="@firebase/analytics",_r="@firebase/app-check-compat",kr="@firebase/app-check",Tr="@firebase/auth",Dr="@firebase/auth-compat",Pr="@firebase/database",Ar="@firebase/data-connect",Cr="@firebase/database-compat",Vr="@firebase/functions",Rr="@firebase/functions-compat",Or="@firebase/installations",Lr="@firebase/installations-compat",Mr="@firebase/messaging",jr="@firebase/messaging-compat",Gr="@firebase/performance",Ur="@firebase/performance-compat",Br="@firebase/remote-config",$r="@firebase/remote-config-compat",Fr="@firebase/storage",Hr="@firebase/storage-compat",zr="@firebase/firestore",Wr="@firebase/ai",Kr="@firebase/firestore-compat",qr="firebase",Jr="12.19.0";/**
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
 */const Et="[DEFAULT]",Yr={[xt]:"fire-core",[xr]:"fire-core-compat",[Ir]:"fire-analytics",[Er]:"fire-analytics-compat",[kr]:"fire-app-check",[_r]:"fire-app-check-compat",[Tr]:"fire-auth",[Dr]:"fire-auth-compat",[Pr]:"fire-rtdb",[Ar]:"fire-data-connect",[Cr]:"fire-rtdb-compat",[Vr]:"fire-fn",[Rr]:"fire-fn-compat",[Or]:"fire-iid",[Lr]:"fire-iid-compat",[Mr]:"fire-fcm",[jr]:"fire-fcm-compat",[Gr]:"fire-perf",[Ur]:"fire-perf-compat",[Br]:"fire-rc",[$r]:"fire-rc-compat",[Fr]:"fire-gcs",[Hr]:"fire-gcs-compat",[zr]:"fire-fst",[Kr]:"fire-fst-compat",[Wr]:"fire-vertex","fire-js":"fire-js",[qr]:"fire-js-all"};/**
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
 */const Ae=new Map,Xr=new Map,It=new Map;function ns(s,e){try{s.container.addComponent(e)}catch(t){z.debug(`Component ${e.name} failed to register with FirebaseApp ${s.name}`,t)}}function Ce(s){const e=s.name;if(It.has(e))return z.debug(`There were multiple attempts to register component ${e}.`),!1;It.set(e,s);for(const t of Ae.values())ns(t,s);for(const t of Xr.values())ns(t,s);return!0}function Vs(s,e){const t=s.container.getProvider("heartbeat").getImmediate({optional:!0});return t&&t.triggerHeartbeat(),s.container.getProvider(e)}function R(s){return s==null?!1:s.settings!==void 0}/**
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
 */const Qr={"no-app":"No Firebase App '{$appName}' has been created - call initializeApp() first","bad-app-name":"Illegal App name: '{$appName}'","duplicate-app":"Firebase App named '{$appName}' already exists with different {$mismatchedParam}. Existing: '{$oldValue}'. New: '{$newValue}'.","app-deleted":"Firebase App named '{$appName}' already deleted","server-app-deleted":"Firebase Server App has been deleted","no-options":"Need to provide options, when not being deployed to hosting via source.","invalid-app-argument":"firebase.{$appName}() takes either no argument or a Firebase App instance.","invalid-log-argument":"First argument to `onLog` must be null or a function.","idb-open":"Error thrown when opening IndexedDB. Original error: {$originalErrorMessage}.","idb-get":"Error thrown when reading from IndexedDB. Original error: {$originalErrorMessage}.","idb-set":"Error thrown when writing to IndexedDB. Original error: {$originalErrorMessage}.","idb-delete":"Error thrown when deleting from IndexedDB. Original error: {$originalErrorMessage}.","finalization-registry-not-supported":"FirebaseServerApp deleteOnDeref field defined but the JS runtime does not support FinalizationRegistry.","invalid-server-app-environment":"FirebaseServerApp is not for use in browser environments."},$=new Oe("app","Firebase",Qr);/**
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
 */class Zr{constructor(e,t,n){this._isDeleted=!1,this._options={...e},this._config={...t},this._name=t.name,this._automaticDataCollectionEnabled=t.automaticDataCollectionEnabled,this._container=n,this.container.addComponent(new we("app",()=>this,"PUBLIC"))}get automaticDataCollectionEnabled(){return this.checkDestroyed(),this._automaticDataCollectionEnabled}set automaticDataCollectionEnabled(e){this.checkDestroyed(),this._automaticDataCollectionEnabled=e}get name(){return this.checkDestroyed(),this._name}get options(){return this.checkDestroyed(),this._options}get config(){return this.checkDestroyed(),this._config}get container(){return this._container}get isDeleted(){return this._isDeleted}set isDeleted(e){this._isDeleted=e}checkDestroyed(){if(this.isDeleted)throw $.create("app-deleted",{appName:this._name})}}/**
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
 */const Me=Jr;function Rs(s,e={}){let t=s;typeof e!="object"&&(e={name:e});const n={name:Et,automaticDataCollectionEnabled:!0,...e},r=n.name;if(typeof r!="string"||!r)throw $.create("bad-app-name",{appName:String(r)});if(t||(t=Ts()),!t)throw $.create("no-options");const i=Ae.get(r);if(i)if(Ne(t,i.options)){if(Ne(n,i.config))return i;throw $.create("duplicate-app",{appName:r,mismatchedParam:"config",oldValue:JSON.stringify(i.config),newValue:JSON.stringify(n)})}else throw $.create("duplicate-app",{appName:r,mismatchedParam:"options",oldValue:JSON.stringify(i.options),newValue:JSON.stringify(t)});const o=new ir(r);for(const c of It.values())o.addComponent(c);const l=new Zr(t,n,o);return Ae.set(r,l),l}function Os(s=Et){const e=Ae.get(s);if(!e&&s===Et&&Ts())return Rs();if(!e)throw $.create("no-app",{appName:s});return e}function ei(){return Array.from(Ae.values())}function fe(s,e,t){let n=Yr[s]??s;t&&(n+=`-${t}`);const r=n.match(/\s|\//),i=e.match(/\s|\//);if(r||i){const o=[`Unable to register library "${n}" with version "${e}":`];r&&o.push(`library name "${n}" contains illegal characters (whitespace or "/")`),r&&i&&o.push("and"),i&&o.push(`version name "${e}" contains illegal characters (whitespace or "/")`),z.warn(o.join(" "));return}Ce(new we(`${n}-version`,()=>({library:n,version:e}),"VERSION"))}/**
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
 */const ti="firebase-heartbeat-database",si=1,Ve="firebase-heartbeat-store";let Nt=null;function Ls(){return Nt||(Nt=Nr(ti,si,{upgrade:(s,e)=>{switch(e){case 0:try{s.createObjectStore(Ve)}catch(t){console.warn(t)}}}}).catch(s=>{throw $.create("idb-open",{originalErrorMessage:s.message})})),Nt}async function ni(s){try{const t=(await Ls()).transaction(Ve),n=await t.objectStore(Ve).get(Ms(s));return await t.done,n}catch(e){if(e instanceof Z)z.warn(e.message);else{const t=$.create("idb-get",{originalErrorMessage:e?.message});z.warn(t.message)}}}async function rs(s,e){try{const n=(await Ls()).transaction(Ve,"readwrite");await n.objectStore(Ve).put(e,Ms(s)),await n.done}catch(t){if(t instanceof Z)z.warn(t.message);else{const n=$.create("idb-set",{originalErrorMessage:t?.message});z.warn(n.message)}}}function Ms(s){return`${s.name}!${s.options.appId}`}/**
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
 */const ri=1024,ii=30;class ai{constructor(e){this.container=e,this._heartbeatsCache=null;const t=this.container.getProvider("app").getImmediate();this._storage=new li(t),this._heartbeatsCachePromise=this._storage.read().then(n=>(this._heartbeatsCache=n,n))}async triggerHeartbeat(){try{const t=this.container.getProvider("platform-logger").getImmediate().getPlatformInfoString(),n=is();if(this._heartbeatsCache?.heartbeats==null&&(this._heartbeatsCache=await this._heartbeatsCachePromise,this._heartbeatsCache?.heartbeats==null)||this._heartbeatsCache.lastSentHeartbeatDate===n||this._heartbeatsCache.heartbeats.some(r=>r.date===n))return;if(this._heartbeatsCache.heartbeats.push({date:n,agent:t}),this._heartbeatsCache.heartbeats.length>ii){const r=ci(this._heartbeatsCache.heartbeats);this._heartbeatsCache.heartbeats.splice(r,1)}return this._storage.overwrite(this._heartbeatsCache)}catch(e){z.warn(e)}}async getHeartbeatsHeader(){try{if(this._heartbeatsCache===null&&await this._heartbeatsCachePromise,this._heartbeatsCache?.heartbeats==null||this._heartbeatsCache.heartbeats.length===0)return"";const e=is(),{heartbeatsToSend:t,unsentEntries:n}=oi(this._heartbeatsCache.heartbeats),r=_s(JSON.stringify({version:2,heartbeats:t}));return this._heartbeatsCache.lastSentHeartbeatDate=e,n.length>0?(this._heartbeatsCache.heartbeats=n,await this._storage.overwrite(this._heartbeatsCache)):(this._heartbeatsCache.heartbeats=[],this._storage.overwrite(this._heartbeatsCache)),r}catch(e){return z.warn(e),""}}}function is(){return new Date().toISOString().substring(0,10)}function oi(s,e=ri){const t=[];let n=s.slice();for(const r of s){const i=t.find(o=>o.agent===r.agent);if(i){if(i.dates.push(r.date),as(t)>e){i.dates.pop();break}}else if(t.push({agent:r.agent,dates:[r.date]}),as(t)>e){t.pop();break}n=n.slice(1)}return{heartbeatsToSend:t,unsentEntries:n}}class li{constructor(e){this.app=e,this._canUseIndexedDBPromise=this.runIndexedDBEnvironmentCheck()}async runIndexedDBEnvironmentCheck(){return Kn()?qn().then(()=>!0).catch(()=>!1):!1}async read(){if(await this._canUseIndexedDBPromise){const t=await ni(this.app);return t?.heartbeats?t:{heartbeats:[]}}else return{heartbeats:[]}}async overwrite(e){if(await this._canUseIndexedDBPromise){const n=await this.read();return rs(this.app,{lastSentHeartbeatDate:e.lastSentHeartbeatDate??n.lastSentHeartbeatDate,heartbeats:e.heartbeats})}else return}async add(e){if(await this._canUseIndexedDBPromise){const n=await this.read();return rs(this.app,{lastSentHeartbeatDate:e.lastSentHeartbeatDate??n.lastSentHeartbeatDate,heartbeats:[...n.heartbeats,...e.heartbeats]})}else return}}function as(s){return _s(JSON.stringify({version:2,heartbeats:s})).length}function ci(s){if(s.length===0)return-1;let e=0,t=s[0].date;for(let n=1;n<s.length;n++)s[n].date<t&&(t=s[n].date,e=n);return e}/**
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
 */function ui(s){Ce(new we("platform-logger",e=>new yr(e),"PRIVATE")),Ce(new we("heartbeat",e=>new ai(e),"PRIVATE")),fe(xt,ss,s),fe(xt,ss,"esm2020"),fe("fire-js","")}/**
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
 */ui("");var di="firebase",hi="12.19.0";/**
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
 */fe(di,hi,"app");function js(){return{"dependent-sdk-initialized-before-auth":"Another Firebase SDK was initialized and is trying to use Auth before Auth is initialized. Please be sure to call `initializeAuth` or `getAuth` before starting any other Firebase SDK."}}const pi=js,Gs=new Oe("auth","Firebase",js());/**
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
 */const Qe=new Ps("@firebase/auth");function Ke(s,...e){Qe.logLevel<=v.WARN&&Qe.warn(`Auth (${Me}): ${s}`,...e)}function qe(s,...e){Qe.logLevel<=v.ERROR&&Qe.error(`Auth (${Me}): ${s}`,...e)}/**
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
 */function M(s,...e){throw Ct(s,...e)}function P(s,...e){return Ct(s,...e)}function rt(s,e,t){const n={...pi(),[e]:t};return new Oe("auth","Firebase",n).create(e,{appName:s.name})}function le(s){return rt(s,"operation-not-supported-in-this-environment","Operations that alter the current user are not supported in conjunction with FirebaseServerApp")}function mi(s,e,t){const n=t;if(!(e instanceof n))throw n.name!==e.constructor.name&&M(s,"argument-error"),rt(s,"argument-error",`Type of ${e.constructor.name} does not match expected instance.Did you pass a reference from a different Auth SDK?`)}function Ct(s,...e){if(typeof s!="string"){const t=e[0],n=[...e.slice(1)];return n[0]&&(n[0].appName=s.name),s._errorFactory.create(t,...n)}return Gs.create(s,...e)}function p(s,e,...t){if(!s)throw Ct(e,...t)}function F(s){const e="INTERNAL ASSERTION FAILED: "+s;throw qe(e),new Error(e)}function W(s,e){s||F(e)}/**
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
 */function _t(){return typeof self<"u"&&self.location?.href||""}function fi(){return os()==="http:"||os()==="https:"}function os(){return typeof self<"u"&&self.location?.protocol||null}/**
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
 */function gi(){return typeof navigator<"u"&&navigator&&"onLine"in navigator&&typeof navigator.onLine=="boolean"&&(fi()||Hn()||"connection"in navigator)?navigator.onLine:!0}function bi(){if(typeof navigator>"u")return null;const s=navigator;return s.languages&&s.languages[0]||s.language||null}/**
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
 */class je{constructor(e,t){this.shortDelay=e,this.longDelay=t,W(t>e,"Short delay should be less than long delay!"),this.isMobile=$n()||zn()}get(){return gi()?this.isMobile?this.longDelay:this.shortDelay:Math.min(5e3,this.shortDelay)}}/**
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
 */function Vt(s,e){W(s.emulator,"Emulator should always be set here");const{url:t}=s.emulator;return e?`${t}${e.startsWith("/")?e.slice(1):e}`:t}/**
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
 */class Us{static initialize(e,t,n){this.fetchImpl=e,t&&(this.headersImpl=t),n&&(this.responseImpl=n)}static fetch(){if(this.fetchImpl)return this.fetchImpl;if(typeof self<"u"&&"fetch"in self)return self.fetch;if(typeof globalThis<"u"&&globalThis.fetch)return globalThis.fetch;if(typeof fetch<"u")return fetch;F("Could not find fetch implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}static headers(){if(this.headersImpl)return this.headersImpl;if(typeof self<"u"&&"Headers"in self)return self.Headers;if(typeof globalThis<"u"&&globalThis.Headers)return globalThis.Headers;if(typeof Headers<"u")return Headers;F("Could not find Headers implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}static response(){if(this.responseImpl)return this.responseImpl;if(typeof self<"u"&&"Response"in self)return self.Response;if(typeof globalThis<"u"&&globalThis.Response)return globalThis.Response;if(typeof Response<"u")return Response;F("Could not find Response implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}}/**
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
 */const Ni={CREDENTIAL_MISMATCH:"custom-token-mismatch",MISSING_CUSTOM_TOKEN:"internal-error",INVALID_IDENTIFIER:"invalid-email",MISSING_CONTINUE_URI:"internal-error",INVALID_PASSWORD:"wrong-password",MISSING_PASSWORD:"missing-password",INVALID_LOGIN_CREDENTIALS:"invalid-credential",EMAIL_EXISTS:"email-already-in-use",PASSWORD_LOGIN_DISABLED:"operation-not-allowed",INVALID_IDP_RESPONSE:"invalid-credential",INVALID_PENDING_TOKEN:"invalid-credential",FEDERATED_USER_ID_ALREADY_LINKED:"credential-already-in-use",MISSING_REQ_TYPE:"internal-error",EMAIL_NOT_FOUND:"user-not-found",RESET_PASSWORD_EXCEED_LIMIT:"too-many-requests",EXPIRED_OOB_CODE:"expired-action-code",INVALID_OOB_CODE:"invalid-action-code",MISSING_OOB_CODE:"internal-error",CREDENTIAL_TOO_OLD_LOGIN_AGAIN:"requires-recent-login",INVALID_ID_TOKEN:"invalid-user-token",TOKEN_EXPIRED:"user-token-expired",USER_NOT_FOUND:"user-token-expired",TOO_MANY_ATTEMPTS_TRY_LATER:"too-many-requests",PASSWORD_DOES_NOT_MEET_REQUIREMENTS:"password-does-not-meet-requirements",INVALID_CODE:"invalid-verification-code",INVALID_SESSION_INFO:"invalid-verification-id",INVALID_TEMPORARY_PROOF:"invalid-credential",MISSING_SESSION_INFO:"missing-verification-id",SESSION_EXPIRED:"code-expired",MISSING_ANDROID_PACKAGE_NAME:"missing-android-pkg-name",UNAUTHORIZED_DOMAIN:"unauthorized-continue-uri",INVALID_OAUTH_CLIENT_ID:"invalid-oauth-client-id",ADMIN_ONLY_OPERATION:"admin-restricted-operation",INVALID_MFA_PENDING_CREDENTIAL:"invalid-multi-factor-session",MFA_ENROLLMENT_NOT_FOUND:"multi-factor-info-not-found",MISSING_MFA_ENROLLMENT_ID:"missing-multi-factor-info",MISSING_MFA_PENDING_CREDENTIAL:"missing-multi-factor-session",SECOND_FACTOR_EXISTS:"second-factor-already-in-use",SECOND_FACTOR_LIMIT_EXCEEDED:"maximum-second-factor-count-exceeded",BLOCKING_FUNCTION_ERROR_RESPONSE:"internal-error",RECAPTCHA_NOT_ENABLED:"recaptcha-not-enabled",MISSING_RECAPTCHA_TOKEN:"missing-recaptcha-token",INVALID_RECAPTCHA_TOKEN:"invalid-recaptcha-token",INVALID_RECAPTCHA_ACTION:"invalid-recaptcha-action",MISSING_CLIENT_TYPE:"missing-client-type",MISSING_RECAPTCHA_VERSION:"missing-recaptcha-version",INVALID_RECAPTCHA_VERSION:"invalid-recaptcha-version",INVALID_REQ_TYPE:"invalid-req-type"};/**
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
 */const wi=["/v1/accounts:signInWithCustomToken","/v1/accounts:signInWithEmailLink","/v1/accounts:signInWithIdp","/v1/accounts:signInWithPassword","/v1/accounts:signInWithPhoneNumber","/v1/token"],vi=new je(3e4,6e4);function Rt(s,e){return s.tenantId&&!e.tenantId?{...e,tenantId:s.tenantId}:e}async function ye(s,e,t,n,r={}){return Bs(s,r,async()=>{let i={},o={};n&&(e==="GET"?o=n:i={body:JSON.stringify(n)});const l=Le({...o,key:s.config.apiKey}).slice(1),c=await s._getAdditionalHeaders();c["Content-Type"]="application/json",s.languageCode&&(c["X-Firebase-Locale"]=s.languageCode);const d={method:e,headers:c,...i};return Fn()||(d.referrerPolicy="strict-origin-when-cross-origin"),s.emulatorConfig&&Pt(s.emulatorConfig.host)&&(d.credentials="include"),Us.fetch()(await $s(s,s.config.apiHost,t,l),d)})}async function Bs(s,e,t){s._canInitEmulator=!1;const n={...Ni,...e};try{const r=new Si(s),i=await Promise.race([t(),r.promise]);r.clearNetworkTimeout();const o=await i.json();if("needConfirmation"in o)throw We(s,"account-exists-with-different-credential",o);if(i.ok&&!("errorMessage"in o))return o;{const l=i.ok?o.errorMessage:o.error.message,[c,d]=l.split(" : ");if(c==="FEDERATED_USER_ID_ALREADY_LINKED")throw We(s,"credential-already-in-use",o);if(c==="EMAIL_EXISTS")throw We(s,"email-already-in-use",o);if(c==="USER_DISABLED")throw We(s,"user-disabled",o);const m=n[c]||c.toLowerCase().replace(/[_\s]+/g,"-");if(d)throw rt(s,m,d);M(s,m)}}catch(r){if(r instanceof Z)throw r;M(s,"network-request-failed",{message:String(r)})}}async function yi(s,e,t,n,r={}){const i=await ye(s,e,t,n,r);return"mfaPendingCredential"in i&&M(s,"multi-factor-auth-required",{_serverResponse:i}),i}async function $s(s,e,t,n){const r=`${e}${t}?${n}`,i=s,o=i.config.emulator?Vt(s.config,r):`${s.config.apiScheme}://${r}`;return wi.includes(t)&&(await i._persistenceManagerAvailable,i._getPersistenceType()==="COOKIE")?i._getPersistence()._getFinalTarget(o).toString():o}class Si{clearNetworkTimeout(){clearTimeout(this.timer)}constructor(e){this.auth=e,this.timer=null,this.promise=new Promise((t,n)=>{this.timer=setTimeout(()=>n(P(this.auth,"network-request-failed")),vi.get())})}}function We(s,e,t){const n={appName:s.name};t.email&&(n.email=t.email),t.phoneNumber&&(n.phoneNumber=t.phoneNumber);const r=P(s,e,n);return r.customData._tokenResponse=t,r}/**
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
 */async function xi(s,e){return ye(s,"POST","/v1/accounts:delete",e)}async function Ze(s,e){return ye(s,"POST","/v1/accounts:lookup",e)}/**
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
 */function Pe(s){if(s)try{const e=new Date(Number(s));if(!isNaN(e.getTime()))return e.toUTCString()}catch{}}async function Ei(s,e=!1){const t=ee(s),n=await t.getIdToken(e),r=Ot(n);p(r&&r.exp&&r.auth_time&&r.iat,t.auth,"internal-error");const i=typeof r.firebase=="object"?r.firebase:void 0,o=i?.sign_in_provider;return{claims:r,token:n,authTime:Pe(wt(r.auth_time)),issuedAtTime:Pe(wt(r.iat)),expirationTime:Pe(wt(r.exp)),signInProvider:o||null,signInSecondFactor:i?.sign_in_second_factor||null}}function wt(s){return Number(s)*1e3}function Ot(s){const[e,t,n]=s.split(".");if(e===void 0||t===void 0||n===void 0)return qe("JWT malformed, contained fewer than 3 sections"),null;try{const r=ks(t);return r?JSON.parse(r):(qe("Failed to decode base64 JWT payload"),null)}catch(r){return qe("Caught error parsing JWT payload as JSON",r?.toString()),null}}function ls(s){const e=Ot(s);return p(e,"internal-error"),p(typeof e.exp<"u","internal-error"),p(typeof e.iat<"u","internal-error"),Number(e.exp)-Number(e.iat)}/**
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
 */async function Re(s,e,t=!1){if(t)return e;try{return await e}catch(n){throw n instanceof Z&&Ii(n)&&s.auth.currentUser===s&&await s.auth.signOut(),n}}function Ii({code:s}){return s==="auth/user-disabled"||s==="auth/user-token-expired"}/**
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
 */class _i{constructor(e){this.user=e,this.isRunning=!1,this.timerId=null,this.errorBackoff=3e4}_start(){this.isRunning||(this.isRunning=!0,this.schedule())}_stop(){this.isRunning&&(this.isRunning=!1,this.timerId!==null&&clearTimeout(this.timerId))}getInterval(e){if(e){const t=this.errorBackoff;return this.errorBackoff=Math.min(this.errorBackoff*2,96e4),t}else{this.errorBackoff=3e4;const n=(this.user.stsTokenManager.expirationTime??0)-Date.now()-3e5;return Math.max(0,n)}}schedule(e=!1){if(!this.isRunning)return;const t=this.getInterval(e);this.timerId=setTimeout(async()=>{await this.iteration()},t)}async iteration(){try{await this.user.getIdToken(!0)}catch(e){e?.code==="auth/network-request-failed"&&this.schedule(!0);return}this.schedule()}}/**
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
 */class kt{constructor(e,t){this.createdAt=e,this.lastLoginAt=t,this._initializeTime()}_initializeTime(){this.lastSignInTime=Pe(this.lastLoginAt),this.creationTime=Pe(this.createdAt)}_copy(e){this.createdAt=e.createdAt,this.lastLoginAt=e.lastLoginAt,this._initializeTime()}toJSON(){return{createdAt:this.createdAt,lastLoginAt:this.lastLoginAt}}}/**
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
 */async function et(s){const e=s.auth,t=await s.getIdToken(),n=await Re(s,Ze(e,{idToken:t}));p(n?.users.length,e,"internal-error");const r=n.users[0];s._notifyReloadListener(r);const i=r.providerUserInfo?.length?Fs(r.providerUserInfo):[],o=Ti(s.providerData,i),l=s.isAnonymous,c=!(s.email&&r.passwordHash)&&!o?.length,d=l?c:!1,m={uid:r.localId,displayName:r.displayName||null,photoURL:r.photoUrl||null,email:r.email||null,emailVerified:r.emailVerified||!1,phoneNumber:r.phoneNumber||null,tenantId:r.tenantId||null,providerData:o,metadata:new kt(r.createdAt,r.lastLoginAt),isAnonymous:d};Object.assign(s,m)}async function ki(s){const e=ee(s);await et(e),await e.auth._persistUserIfCurrent(e),e.auth._notifyListenersIfCurrent(e)}function Ti(s,e){return[...s.filter(n=>!e.some(r=>r.providerId===n.providerId)),...e]}function Fs(s){return s.map(({providerId:e,...t})=>({providerId:e,uid:t.rawId||"",displayName:t.displayName||null,email:t.email||null,phoneNumber:t.phoneNumber||null,photoURL:t.photoUrl||null}))}/**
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
 */async function Di(s,e){const t=await Bs(s,{},async()=>{const n=Le({grant_type:"refresh_token",refresh_token:e}).slice(1),{tokenApiHost:r,apiKey:i}=s.config,o=await $s(s,r,"/v1/token",`key=${i}`),l=await s._getAdditionalHeaders();l["Content-Type"]="application/x-www-form-urlencoded";const c={method:"POST",headers:l,body:n};return s.emulatorConfig&&Pt(s.emulatorConfig.host)&&(c.credentials="include"),Us.fetch()(o,c)});return{accessToken:t.access_token,expiresIn:t.expires_in,refreshToken:t.refresh_token}}async function Pi(s,e){return ye(s,"POST","/v2/accounts:revokeToken",Rt(s,e))}/**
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
 */class ge{constructor(){this.refreshToken=null,this.accessToken=null,this.expirationTime=null}get isExpired(){return!this.expirationTime||Date.now()>this.expirationTime-3e4}updateFromServerResponse(e){p(e.idToken,"internal-error"),p(typeof e.idToken<"u","internal-error"),p(typeof e.refreshToken<"u","internal-error");const t="expiresIn"in e&&typeof e.expiresIn<"u"?Number(e.expiresIn):ls(e.idToken);this.updateTokensAndExpiration(e.idToken,e.refreshToken,t)}updateFromIdToken(e){p(e.length!==0,"internal-error");const t=ls(e);this.updateTokensAndExpiration(e,null,t)}async getToken(e,t=!1){return!t&&this.accessToken&&!this.isExpired?this.accessToken:(p(this.refreshToken,e,"user-token-expired"),this.refreshToken?(await this.refresh(e,this.refreshToken),this.accessToken):null)}clearRefreshToken(){this.refreshToken=null}async refresh(e,t){const{accessToken:n,refreshToken:r,expiresIn:i}=await Di(e,t);this.updateTokensAndExpiration(n,r,Number(i))}updateTokensAndExpiration(e,t,n){this.refreshToken=t||null,this.accessToken=e||null,this.expirationTime=Date.now()+n*1e3}static fromJSON(e,t){const{refreshToken:n,accessToken:r,expirationTime:i}=t,o=new ge;return n&&(p(typeof n=="string","internal-error",{appName:e}),o.refreshToken=n),r&&(p(typeof r=="string","internal-error",{appName:e}),o.accessToken=r),i&&(p(typeof i=="number","internal-error",{appName:e}),o.expirationTime=i),o}toJSON(){return{refreshToken:this.refreshToken,accessToken:this.accessToken,expirationTime:this.expirationTime}}_assign(e){this.accessToken=e.accessToken,this.refreshToken=e.refreshToken,this.expirationTime=e.expirationTime}_clone(){return Object.assign(new ge,this.toJSON())}_performRefresh(){return F("not implemented")}}/**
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
 */function q(s,e){p(typeof s=="string"||typeof s>"u","internal-error",{appName:e})}class D{constructor({uid:e,auth:t,stsTokenManager:n,...r}){this.providerId="firebase",this.proactiveRefresh=new _i(this),this.reloadUserInfo=null,this.reloadListener=null,this.uid=e,this.auth=t,this.stsTokenManager=n,this.accessToken=n.accessToken,this.displayName=r.displayName||null,this.email=r.email||null,this.emailVerified=r.emailVerified||!1,this.phoneNumber=r.phoneNumber||null,this.photoURL=r.photoURL||null,this.isAnonymous=r.isAnonymous||!1,this.tenantId=r.tenantId||null,this.providerData=r.providerData?[...r.providerData]:[],this.metadata=new kt(r.createdAt||void 0,r.lastLoginAt||void 0)}async getIdToken(e){const t=await Re(this,this.stsTokenManager.getToken(this.auth,e));return p(t,this.auth,"internal-error"),this.accessToken!==t&&(this.accessToken=t,await this.auth._persistUserIfCurrent(this),this.auth._notifyListenersIfCurrent(this)),t}getIdTokenResult(e){return Ei(this,e)}reload(){return ki(this)}_assign(e){this!==e&&(p(this.uid===e.uid,this.auth,"internal-error"),this.displayName=e.displayName,this.photoURL=e.photoURL,this.email=e.email,this.emailVerified=e.emailVerified,this.phoneNumber=e.phoneNumber,this.isAnonymous=e.isAnonymous,this.tenantId=e.tenantId,this.providerData=e.providerData.map(t=>({...t})),this.metadata._copy(e.metadata),this.stsTokenManager._assign(e.stsTokenManager))}_clone(e){const t=new D({...this,auth:e,stsTokenManager:this.stsTokenManager._clone()});return t.metadata._copy(this.metadata),t}_onReload(e){p(!this.reloadListener,this.auth,"internal-error"),this.reloadListener=e,this.reloadUserInfo&&(this._notifyReloadListener(this.reloadUserInfo),this.reloadUserInfo=null)}_notifyReloadListener(e){this.reloadListener?this.reloadListener(e):this.reloadUserInfo=e}_startProactiveRefresh(){this.proactiveRefresh._start()}_stopProactiveRefresh(){this.proactiveRefresh._stop()}async _updateTokensIfNecessary(e,t=!1){let n=!1;e.idToken&&e.idToken!==this.stsTokenManager.accessToken&&(this.stsTokenManager.updateFromServerResponse(e),n=!0),t&&await et(this),await this.auth._persistUserIfCurrent(this),n&&this.auth._notifyListenersIfCurrent(this)}async delete(){if(R(this.auth.app))return Promise.reject(le(this.auth));const e=await this.getIdToken();return await Re(this,xi(this.auth,{idToken:e})),this.stsTokenManager.clearRefreshToken(),this.auth.signOut()}toJSON(){return{uid:this.uid,email:this.email||void 0,emailVerified:this.emailVerified,displayName:this.displayName||void 0,isAnonymous:this.isAnonymous,photoURL:this.photoURL||void 0,phoneNumber:this.phoneNumber||void 0,tenantId:this.tenantId||void 0,providerData:this.providerData.map(e=>({...e})),stsTokenManager:this.stsTokenManager.toJSON(),_redirectEventId:this._redirectEventId,...this.metadata.toJSON(),apiKey:this.auth.config.apiKey,appName:this.auth.name}}get refreshToken(){return this.stsTokenManager.refreshToken||""}static _fromJSON(e,t){const n=t.displayName??void 0,r=t.email??void 0,i=t.phoneNumber??void 0,o=t.photoURL??void 0,l=t.tenantId??void 0,c=t._redirectEventId??void 0,d=t.createdAt??void 0,m=t.lastLoginAt??void 0,{uid:g,emailVerified:w,isAnonymous:f,providerData:N,stsTokenManager:_}=t;p(g&&_,e,"internal-error");const T=ge.fromJSON(this.name,_);p(typeof g=="string",e,"internal-error"),q(n,e.name),q(r,e.name),p(typeof w=="boolean",e,"internal-error"),p(typeof f=="boolean",e,"internal-error"),q(i,e.name),q(o,e.name),q(l,e.name),q(c,e.name),q(d,e.name),q(m,e.name);const A=new D({uid:g,auth:e,email:r,emailVerified:w,displayName:n,isAnonymous:f,photoURL:o,phoneNumber:i,tenantId:l,stsTokenManager:T,createdAt:d,lastLoginAt:m});return N&&Array.isArray(N)&&(A.providerData=N.map(j=>({...j}))),c&&(A._redirectEventId=c),A}static async _fromIdTokenResponse(e,t,n=!1){const r=new ge;r.updateFromServerResponse(t);const i=new D({uid:t.localId,auth:e,stsTokenManager:r,isAnonymous:n});return await et(i),i}static async _fromGetAccountInfoResponse(e,t,n){const r=t.users[0];p(r.localId!==void 0,"internal-error");const i=r.providerUserInfo!==void 0?Fs(r.providerUserInfo):[],o=!(r.email&&r.passwordHash)&&!i?.length,l=new ge;l.updateFromIdToken(n);const c=new D({uid:r.localId,auth:e,stsTokenManager:l,isAnonymous:o}),d={uid:r.localId,displayName:r.displayName||null,photoURL:r.photoUrl||null,email:r.email||null,emailVerified:r.emailVerified||!1,phoneNumber:r.phoneNumber||null,tenantId:r.tenantId||null,providerData:i,metadata:new kt(r.createdAt,r.lastLoginAt),isAnonymous:!(r.email&&r.passwordHash)&&!i?.length};return Object.assign(c,d),c}}/**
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
 */const cs=new Map;function H(s){W(s instanceof Function,"Expected a class definition");let e=cs.get(s);return e?(W(e instanceof s,"Instance stored in cache mismatched with class"),e):(e=new s,cs.set(s,e),e)}/**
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
 */class Hs{constructor(){this.type="NONE",this.storage={}}async _isAvailable(){return!0}async _set(e,t){this.storage[e]=t}async _get(e){const t=this.storage[e];return t===void 0?null:t}async _remove(e){delete this.storage[e]}_addListener(e,t){}_removeListener(e,t){}}Hs.type="NONE";const us=Hs;/**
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
 */function Je(s,e,t){return`firebase:${s}:${e}:${t}`}class ce{constructor(e,t,n){this.persistence=e,this.auth=t,this.userKey=n;const{config:r,name:i}=this.auth;this.fullUserKey=Je(this.userKey,r.apiKey,i),this.fullPersistenceKey=Je("persistence",r.apiKey,i),this.boundEventHandler=t._onStorageEvent.bind(t);try{this.persistence._addListener(this.fullUserKey,this.boundEventHandler)}catch{}}setCurrentUser(e){return this.persistence._set(this.fullUserKey,e.toJSON())}async getCurrentUser(){const e=await this.persistence._get(this.fullUserKey);if(!e)return null;if(typeof e=="string"){const t=await Ze(this.auth,{idToken:e}).catch(()=>{});return t?D._fromGetAccountInfoResponse(this.auth,t,e):null}return D._fromJSON(this.auth,e)}removeCurrentUser(){return this.persistence._remove(this.fullUserKey)}savePersistenceForRedirect(){return this.persistence._set(this.fullPersistenceKey,this.persistence.type)}async setPersistence(e){if(this.persistence===e)return;const t=await this.getCurrentUser();if(await this.removeCurrentUser(),this.persistence=e,t)return this.setCurrentUser(t)}delete(){try{this.persistence._removeListener(this.fullUserKey,this.boundEventHandler)}catch{}}static async create(e,t,n="authUser"){if(!t.length)return new ce(H(us),e,n);const r=(await Promise.all(t.map(async d=>{try{if(await d._isAvailable())return d}catch{return}}))).filter(d=>d);let i=r[0]||H(us);const o=Je(n,e.config.apiKey,e.name);let l=null;for(const d of t)try{const m=await d._get(o);if(m){let g;if(typeof m=="string"){const w=await Ze(e,{idToken:m}).catch(()=>{});if(!w)break;g=await D._fromGetAccountInfoResponse(e,w,m)}else g=D._fromJSON(e,m);d!==i&&(l=g),i=d;break}}catch{}const c=r.filter(d=>d._shouldAllowMigration);return!i._shouldAllowMigration||!c.length?new ce(i,e,n):(i=c[0],l&&await i._set(o,l.toJSON()),await Promise.all(t.map(async d=>{if(d!==i)try{await d._remove(o)}catch{}})),new ce(i,e,n))}}/**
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
 */function ds(s){const e=s.toLowerCase();if(e.includes("opera/")||e.includes("opr/")||e.includes("opios/"))return"Opera";if(qs(e))return"IEMobile";if(e.includes("msie")||e.includes("trident/"))return"IE";if(e.includes("edge/"))return"Edge";if(zs(e))return"Firefox";if(e.includes("silk/"))return"Silk";if(Ys(e))return"Blackberry";if(Xs(e))return"Webos";if(Ws(e))return"Safari";if((e.includes("chrome/")||Ks(e))&&!e.includes("edge/"))return"Chrome";if(Js(e))return"Android";{const t=/([a-zA-Z\d\.]+)\/[a-zA-Z\d\.]*$/,n=s.match(t);if(n?.length===2)return n[1]}return"Other"}function zs(s=E()){return/firefox\//i.test(s)}function Ws(s=E()){const e=s.toLowerCase();return e.includes("safari/")&&!e.includes("chrome/")&&!e.includes("crios/")&&!e.includes("android")}function Ks(s=E()){return/crios\//i.test(s)}function qs(s=E()){return/iemobile/i.test(s)}function Js(s=E()){return/android/i.test(s)}function Ys(s=E()){return/blackberry/i.test(s)}function Xs(s=E()){return/webos/i.test(s)}function Lt(s=E()){return/iphone|ipad|ipod/i.test(s)||/macintosh/i.test(s)&&/mobile/i.test(s)}function Ai(s=E()){return Lt(s)&&!!window.navigator?.standalone}function Ci(){return Wn()&&document.documentMode===10}function Qs(s=E()){return Lt(s)||Js(s)||Xs(s)||Ys(s)||/windows phone/i.test(s)||qs(s)}/**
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
 */function Zs(s,e=[]){let t;switch(s){case"Browser":t=ds(E());break;case"Worker":t=`${ds(E())}-${s}`;break;default:t=s}const n=e.length?e.join(","):"FirebaseCore-web";return`${t}/JsCore/${Me}/${n}`}/**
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
 */class Vi{constructor(e){this.auth=e,this.queue=[]}pushCallback(e,t){const n=i=>new Promise((o,l)=>{try{const c=e(i);o(c)}catch(c){l(c)}});n.onAbort=t,this.queue.push(n);const r=this.queue.length-1;return()=>{this.queue[r]=()=>Promise.resolve()}}async runMiddleware(e){if(this.auth.currentUser===e)return;const t=[];try{for(const n of this.queue)await n(e),n.onAbort&&t.push(n.onAbort)}catch(n){t.reverse();for(const r of t)try{r()}catch{}throw this.auth._errorFactory.create("login-blocked",{originalMessage:n?.message})}}}/**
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
 */async function Ri(s,e={}){return ye(s,"GET","/v2/passwordPolicy",Rt(s,e))}/**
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
 */const Oi=6;class Li{constructor(e){const t=e.customStrengthOptions;this.customStrengthOptions={},this.customStrengthOptions.minPasswordLength=t.minPasswordLength??Oi,t.maxPasswordLength&&(this.customStrengthOptions.maxPasswordLength=t.maxPasswordLength),t.containsLowercaseCharacter!==void 0&&(this.customStrengthOptions.containsLowercaseLetter=t.containsLowercaseCharacter),t.containsUppercaseCharacter!==void 0&&(this.customStrengthOptions.containsUppercaseLetter=t.containsUppercaseCharacter),t.containsNumericCharacter!==void 0&&(this.customStrengthOptions.containsNumericCharacter=t.containsNumericCharacter),t.containsNonAlphanumericCharacter!==void 0&&(this.customStrengthOptions.containsNonAlphanumericCharacter=t.containsNonAlphanumericCharacter),this.enforcementState=e.enforcementState,this.enforcementState==="ENFORCEMENT_STATE_UNSPECIFIED"&&(this.enforcementState="OFF"),this.allowedNonAlphanumericCharacters=e.allowedNonAlphanumericCharacters?.join("")??"",this.forceUpgradeOnSignin=e.forceUpgradeOnSignin??!1,this.schemaVersion=e.schemaVersion}validatePassword(e){const t={isValid:!0,passwordPolicy:this};return this.validatePasswordLengthOptions(e,t),this.validatePasswordCharacterOptions(e,t),t.isValid&&(t.isValid=t.meetsMinPasswordLength??!0),t.isValid&&(t.isValid=t.meetsMaxPasswordLength??!0),t.isValid&&(t.isValid=t.containsLowercaseLetter??!0),t.isValid&&(t.isValid=t.containsUppercaseLetter??!0),t.isValid&&(t.isValid=t.containsNumericCharacter??!0),t.isValid&&(t.isValid=t.containsNonAlphanumericCharacter??!0),t}validatePasswordLengthOptions(e,t){const n=this.customStrengthOptions.minPasswordLength,r=this.customStrengthOptions.maxPasswordLength;n&&(t.meetsMinPasswordLength=e.length>=n),r&&(t.meetsMaxPasswordLength=e.length<=r)}validatePasswordCharacterOptions(e,t){this.updatePasswordCharacterOptionsStatuses(t,!1,!1,!1,!1);let n;for(let r=0;r<e.length;r++)n=e.charAt(r),this.updatePasswordCharacterOptionsStatuses(t,n>="a"&&n<="z",n>="A"&&n<="Z",n>="0"&&n<="9",this.allowedNonAlphanumericCharacters.includes(n))}updatePasswordCharacterOptionsStatuses(e,t,n,r,i){this.customStrengthOptions.containsLowercaseLetter&&(e.containsLowercaseLetter||(e.containsLowercaseLetter=t)),this.customStrengthOptions.containsUppercaseLetter&&(e.containsUppercaseLetter||(e.containsUppercaseLetter=n)),this.customStrengthOptions.containsNumericCharacter&&(e.containsNumericCharacter||(e.containsNumericCharacter=r)),this.customStrengthOptions.containsNonAlphanumericCharacter&&(e.containsNonAlphanumericCharacter||(e.containsNonAlphanumericCharacter=i))}}/**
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
 */class Mi{constructor(e,t,n,r){this.app=e,this.heartbeatServiceProvider=t,this.appCheckServiceProvider=n,this.config=r,this.currentUser=null,this.emulatorConfig=null,this.operations=Promise.resolve(),this.authStateSubscription=new hs(this),this.idTokenSubscription=new hs(this),this.beforeStateQueue=new Vi(this),this.redirectUser=null,this.isProactiveRefreshEnabled=!1,this.EXPECTED_PASSWORD_POLICY_SCHEMA_VERSION=1,this._canInitEmulator=!0,this._isInitialized=!1,this._deleted=!1,this._initializationPromise=null,this._popupRedirectResolver=null,this._errorFactory=Gs,this._agentRecaptchaConfig=null,this._tenantRecaptchaConfigs={},this._projectPasswordPolicy=null,this._tenantPasswordPolicies={},this._resolvePersistenceManagerAvailable=void 0,this.lastNotifiedUid=void 0,this.languageCode=null,this.tenantId=null,this.settings={appVerificationDisabledForTesting:!1},this.frameworks=[],this.name=e.name,this.clientVersion=r.sdkClientVersion,this._persistenceManagerAvailable=new Promise(i=>this._resolvePersistenceManagerAvailable=i)}_initializeWithPersistence(e,t){return t&&(this._popupRedirectResolver=H(t)),this._initializationPromise=this.queue(async()=>{if(!this._deleted){try{this.persistenceManager=await ce.create(this,e)}catch(n){Ke(`Failed to initialize persistence: ${n}`),this.persistenceManager=await ce.create(this,[])}finally{this._resolvePersistenceManagerAvailable?.()}if(!this._deleted){if(this._popupRedirectResolver?._shouldInitProactively)try{await this._popupRedirectResolver._initialize(this)}catch{}try{await this.initializeCurrentUser(t)}catch(n){Ke(`Failed to initialize current user: ${n}`),await this.directlySetCurrentUser(null).catch(()=>{})}this.lastNotifiedUid=this.currentUser?.uid||null,!this._deleted&&(this._isInitialized=!0)}}}),this._initializationPromise}async _onStorageEvent(){if(this._deleted)return;const e=await this.assertedPersistence.getCurrentUser();if(!(!this.currentUser&&!e)){if(this.currentUser&&e&&this.currentUser.uid===e.uid){this._currentUser._assign(e),await this.currentUser.getIdToken();return}await this._updateCurrentUser(e,!0)}}async initializeCurrentUserFromIdToken(e){try{const t=await Ze(this,{idToken:e}),n=await D._fromGetAccountInfoResponse(this,t,e);await this.directlySetCurrentUser(n)}catch(t){console.warn("FirebaseServerApp could not login user with provided authIdToken: ",t),await this.directlySetCurrentUser(null)}}async initializeCurrentUser(e){if(R(this.app)){const i=this.app.settings.authIdToken;return i?new Promise(o=>{setTimeout(()=>this.initializeCurrentUserFromIdToken(i).then(o,o))}):this.directlySetCurrentUser(null)}const t=await this.assertedPersistence.getCurrentUser();let n=t,r=!1;if(e&&this.config.authDomain){await this.getOrInitRedirectPersistenceManager();const i=this.redirectUser?._redirectEventId,o=n?._redirectEventId,l=await this.tryRedirectSignIn(e);(!i||i===o)&&l?.user&&(n=l.user,r=!0)}if(!n)return this.directlySetCurrentUser(null);if(!n._redirectEventId){if(r)try{await this.beforeStateQueue.runMiddleware(n)}catch(i){n=t,this._popupRedirectResolver._overrideRedirectResult(this,()=>Promise.reject(i))}return n?this.reloadAndSetCurrentUserOrClear(n):this.directlySetCurrentUser(null)}return p(this._popupRedirectResolver,this,"argument-error"),await this.getOrInitRedirectPersistenceManager(),this.redirectUser&&this.redirectUser._redirectEventId===n._redirectEventId?this.directlySetCurrentUser(n):this.reloadAndSetCurrentUserOrClear(n)}async tryRedirectSignIn(e){let t=null;try{t=await this._popupRedirectResolver._completeRedirectFn(this,e,!0)}catch{await this._setRedirectUser(null)}return t}async reloadAndSetCurrentUserOrClear(e){try{await et(e)}catch(t){if(t?.code!=="auth/network-request-failed")return this.directlySetCurrentUser(null)}return this.directlySetCurrentUser(e)}useDeviceLanguage(){this.languageCode=bi()}async _delete(){this._deleted=!0}async updateCurrentUser(e){if(R(this.app))return Promise.reject(le(this));const t=e?ee(e):null;return t&&p(t.auth.config.apiKey===this.config.apiKey,this,"invalid-user-token"),this._updateCurrentUser(t&&t._clone(this))}async _updateCurrentUser(e,t=!1){if(!this._deleted)return e&&p(this.tenantId===e.tenantId,this,"tenant-id-mismatch"),t||await this.beforeStateQueue.runMiddleware(e),this.queue(async()=>{await this.directlySetCurrentUser(e),this.notifyAuthListeners()})}async signOut(){return R(this.app)?Promise.reject(le(this)):(await this.beforeStateQueue.runMiddleware(null),(this.redirectPersistenceManager||this._popupRedirectResolver)&&await this._setRedirectUser(null),this._updateCurrentUser(null,!0))}setPersistence(e){return R(this.app)?Promise.reject(le(this)):this.queue(async()=>{await this.assertedPersistence.setPersistence(H(e))})}_getRecaptchaConfig(){return this.tenantId==null?this._agentRecaptchaConfig:this._tenantRecaptchaConfigs[this.tenantId]}async validatePassword(e){this._getPasswordPolicyInternal()||await this._updatePasswordPolicy();const t=this._getPasswordPolicyInternal();return t.schemaVersion!==this.EXPECTED_PASSWORD_POLICY_SCHEMA_VERSION?Promise.reject(this._errorFactory.create("unsupported-password-policy-schema-version",{})):t.validatePassword(e)}_getPasswordPolicyInternal(){return this.tenantId===null?this._projectPasswordPolicy:this._tenantPasswordPolicies[this.tenantId]}async _updatePasswordPolicy(){const e=await Ri(this),t=new Li(e);this.tenantId===null?this._projectPasswordPolicy=t:this._tenantPasswordPolicies[this.tenantId]=t}_getPersistenceType(){return this.assertedPersistence.persistence.type}_getPersistence(){return this.assertedPersistence.persistence}_updateErrorMap(e){this._errorFactory=new Oe("auth","Firebase",e())}onAuthStateChanged(e,t,n){return this.registerStateListener(this.authStateSubscription,e,t,n)}beforeAuthStateChanged(e,t){return this.beforeStateQueue.pushCallback(e,t)}onIdTokenChanged(e,t,n){return this.registerStateListener(this.idTokenSubscription,e,t,n)}authStateReady(){return new Promise((e,t)=>{if(this.currentUser)e();else{const n=this.onAuthStateChanged(()=>{n(),e()},t)}})}async revokeAccessToken(e){if(this.currentUser){const t=await this.currentUser.getIdToken(),n={providerId:"apple.com",tokenType:"ACCESS_TOKEN",token:e,idToken:t};this.tenantId!=null&&(n.tenantId=this.tenantId),await Pi(this,n)}}toJSON(){return{apiKey:this.config.apiKey,authDomain:this.config.authDomain,appName:this.name,currentUser:this._currentUser?.toJSON()}}async _setRedirectUser(e,t){const n=await this.getOrInitRedirectPersistenceManager(t);return e===null?n.removeCurrentUser():n.setCurrentUser(e)}async getOrInitRedirectPersistenceManager(e){if(!this.redirectPersistenceManager){const t=e&&H(e)||this._popupRedirectResolver;p(t,this,"argument-error"),this.redirectPersistenceManager=await ce.create(this,[H(t._redirectPersistence)],"redirectUser"),this.redirectUser=await this.redirectPersistenceManager.getCurrentUser()}return this.redirectPersistenceManager}async _redirectUserForId(e){return this._isInitialized&&await this.queue(async()=>{}),this._currentUser?._redirectEventId===e?this._currentUser:this.redirectUser?._redirectEventId===e?this.redirectUser:null}async _persistUserIfCurrent(e){if(e===this.currentUser)return this.queue(async()=>this.directlySetCurrentUser(e))}_notifyListenersIfCurrent(e){e===this.currentUser&&this.notifyAuthListeners()}_key(){return`${this.config.authDomain}:${this.config.apiKey}:${this.name}`}_startProactiveRefresh(){this.isProactiveRefreshEnabled=!0,this.currentUser&&this._currentUser._startProactiveRefresh()}_stopProactiveRefresh(){this.isProactiveRefreshEnabled=!1,this.currentUser&&this._currentUser._stopProactiveRefresh()}get _currentUser(){return this.currentUser}notifyAuthListeners(){if(!this._isInitialized)return;this.idTokenSubscription.next(this.currentUser);const e=this.currentUser?.uid??null;this.lastNotifiedUid!==e&&(this.lastNotifiedUid=e,this.authStateSubscription.next(this.currentUser))}registerStateListener(e,t,n,r){if(this._deleted)return()=>{};const i=typeof t=="function"?t:t.next.bind(t);let o=!1;const l=this._isInitialized?Promise.resolve():this._initializationPromise;if(p(l,this,"internal-error"),l.then(()=>{o||i(this.currentUser)}).catch(c=>{if(!o)if(typeof t!="function"&&t.error)t.error(c);else if(n)n(c);else throw c}),typeof t=="function"){const c=e.addObserver(t,n,r);return()=>{o=!0,c()}}else{const c=e.addObserver(t);return()=>{o=!0,c()}}}async directlySetCurrentUser(e){if(this.currentUser&&this.currentUser!==e&&this._currentUser._stopProactiveRefresh(),e&&this.isProactiveRefreshEnabled&&e._startProactiveRefresh(),this.currentUser=e,this.persistenceManager)try{e?await this.persistenceManager.setCurrentUser(e):await this.persistenceManager.removeCurrentUser()}catch(t){const n=t?.message||String(t),r=rt(this,"internal-error",`An internal AuthError has occurred: ${n}`);throw r.customData={originalError:t},r}}queue(e){return this.operations=this.operations.then(e,e),this.operations}get assertedPersistence(){return p(this.persistenceManager,this,"internal-error"),this.persistenceManager}_logFramework(e){!e||this.frameworks.includes(e)||(this.frameworks.push(e),this.frameworks.sort(),this.clientVersion=Zs(this.config.clientPlatform,this._getFrameworks()))}_getFrameworks(){return this.frameworks}async _getAdditionalHeaders(){const e={"X-Client-Version":this.clientVersion};this.app.options.appId&&(e["X-Firebase-gmpid"]=this.app.options.appId);const t=await this.heartbeatServiceProvider.getImmediate({optional:!0})?.getHeartbeatsHeader();t&&(e["X-Firebase-Client"]=t);const n=await this._getAppCheckToken();return n&&(e["X-Firebase-AppCheck"]=n),e}async _getAppCheckToken(){if(R(this.app)&&this.app.settings.appCheckToken)return this.app.settings.appCheckToken;const e=await this.appCheckServiceProvider.getImmediate({optional:!0})?.getToken();return e?.error&&Ke(`Error while retrieving App Check token: ${e.error}`),e?.token}}function it(s){return ee(s)}class hs{constructor(e){this.auth=e,this.observer=null,this.addObserver=Qn(t=>this.observer=t)}get next(){return p(this.observer,this.auth,"internal-error"),this.observer.next.bind(this.observer)}}/**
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
 */let Mt={async loadJS(){throw new Error("Unable to load external scripts")},recaptchaV2Script:"",recaptchaEnterpriseScript:"",gapiScript:""};function ji(s){Mt=s}function Gi(s){return Mt.loadJS(s)}function Ui(){return Mt.gapiScript}function Bi(s){return`__${s}${Math.floor(Math.random()*1e6)}`}/**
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
 */function $i(s,e){const t=Vs(s,"auth");if(t.isInitialized()){const r=t.getImmediate(),i=t.getOptions();if(Ne(i,e??{}))return r;M(r,"already-initialized")}return t.initialize({options:e})}function Fi(s,e){const t=e?.persistence||[],n=(Array.isArray(t)?t:[t]).map(H);e?.errorMap&&s._updateErrorMap(e.errorMap),s._initializeWithPersistence(n,e?.popupRedirectResolver)}function Hi(s,e,t){const n=it(s);p(/^https?:\/\//.test(e),n,"invalid-emulator-scheme");const r=!1,i=en(e),{host:o,port:l}=zi(e),c=l===null?"":`:${l}`,d={url:`${i}//${o}${c}/`},m=Object.freeze({host:o,port:l,protocol:i.replace(":",""),options:Object.freeze({disableWarnings:r})});if(!n._canInitEmulator){p(n.config.emulator&&n.emulatorConfig,n,"emulator-config-failed"),p(Ne(d,n.config.emulator)&&Ne(m,n.emulatorConfig),n,"emulator-config-failed");return}n.config.emulator=d,n.emulatorConfig=m,n.settings.appVerificationDisabledForTesting=!0,Pt(o)?tr(`${i}//${o}${c}`):Wi()}function en(s){const e=s.indexOf(":");return e<0?"":s.substr(0,e+1)}function zi(s){const e=en(s),t=/(\/\/)?([^?#/]+)/.exec(s.substr(e.length));if(!t)return{host:"",port:null};const n=t[2].split("@").pop()||"",r=/^(\[[^\]]+\])(:|$)/.exec(n);if(r){const i=r[1];return{host:i,port:ps(n.substr(i.length+1))}}else{const[i,o]=n.split(":");return{host:i,port:ps(o)}}}function ps(s){if(!s)return null;const e=Number(s);return isNaN(e)?null:e}function Wi(){function s(){const e=document.createElement("p"),t=e.style;e.innerText="Running in emulator mode. Do not use with production credentials.",t.position="fixed",t.width="100%",t.backgroundColor="#ffffff",t.border=".1em solid #000000",t.color="#b50000",t.bottom="0px",t.left="0px",t.margin="0px",t.zIndex="10000",t.textAlign="center",e.classList.add("firebase-emulator-warning"),document.body.appendChild(e)}typeof console<"u"&&typeof console.info=="function"&&console.info("WARNING: You are using the Auth Emulator, which is intended for local testing only.  Do not use with production credentials."),typeof window<"u"&&typeof document<"u"&&(document.readyState==="loading"?window.addEventListener("DOMContentLoaded",s):s())}/**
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
 */class tn{constructor(e,t){this.providerId=e,this.signInMethod=t}toJSON(){return F("not implemented")}_getIdTokenResponse(e){return F("not implemented")}_linkToIdToken(e,t){return F("not implemented")}_getReauthenticationResolver(e){return F("not implemented")}}/**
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
 */async function be(s,e){return yi(s,"POST","/v1/accounts:signInWithIdp",Rt(s,e))}/**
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
 */const Ki="http://localhost";class de extends tn{constructor(){super(...arguments),this.pendingToken=null}static _fromParams(e){const t=new de(e.providerId,e.signInMethod);return e.idToken||e.accessToken?(e.idToken&&(t.idToken=e.idToken),e.accessToken&&(t.accessToken=e.accessToken),e.nonce&&!e.pendingToken&&(t.nonce=e.nonce),e.pendingToken&&(t.pendingToken=e.pendingToken)):e.oauthToken&&e.oauthTokenSecret?(t.accessToken=e.oauthToken,t.secret=e.oauthTokenSecret):M("argument-error"),t}toJSON(){return{idToken:this.idToken,accessToken:this.accessToken,secret:this.secret,nonce:this.nonce,pendingToken:this.pendingToken,providerId:this.providerId,signInMethod:this.signInMethod}}static fromJSON(e){const t=typeof e=="string"?JSON.parse(e):e,{providerId:n,signInMethod:r,...i}=t;if(!n||!r)return null;const o=new de(n,r);return o.idToken=i.idToken||void 0,o.accessToken=i.accessToken||void 0,o.secret=i.secret,o.nonce=i.nonce,o.pendingToken=i.pendingToken||null,o}_getIdTokenResponse(e){const t=this.buildRequest();return be(e,t)}_linkToIdToken(e,t){const n=this.buildRequest();return n.idToken=t,be(e,n)}_getReauthenticationResolver(e){const t=this.buildRequest();return t.autoCreate=!1,be(e,t)}buildRequest(){const e={requestUri:Ki,returnSecureToken:!0};if(this.pendingToken)e.pendingToken=this.pendingToken;else{const t={};this.idToken&&(t.id_token=this.idToken),this.accessToken&&(t.access_token=this.accessToken),this.secret&&(t.oauth_token_secret=this.secret),t.providerId=this.providerId,this.nonce&&!this.pendingToken&&(t.nonce=this.nonce),e.postBody=Le(t)}return e}}/**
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
 */class jt{constructor(e){this.providerId=e,this.defaultLanguageCode=null,this.customParameters={}}setDefaultLanguage(e){this.defaultLanguageCode=e}setCustomParameters(e){return this.customParameters=e,this}getCustomParameters(){return this.customParameters}}/**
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
 */class Ge extends jt{constructor(){super(...arguments),this.scopes=[]}addScope(e){return this.scopes.includes(e)||this.scopes.push(e),this}getScopes(){return[...this.scopes]}}/**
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
 */class J extends Ge{constructor(){super("facebook.com")}static credential(e){return de._fromParams({providerId:J.PROVIDER_ID,signInMethod:J.FACEBOOK_SIGN_IN_METHOD,accessToken:e})}static credentialFromResult(e){return J.credentialFromTaggedObject(e)}static credentialFromError(e){return J.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e||!("oauthAccessToken"in e)||!e.oauthAccessToken)return null;try{return J.credential(e.oauthAccessToken)}catch{return null}}}J.FACEBOOK_SIGN_IN_METHOD="facebook.com";J.PROVIDER_ID="facebook.com";/**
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
 */class O extends Ge{constructor(){super("google.com"),this.addScope("profile")}static credential(e,t){return de._fromParams({providerId:O.PROVIDER_ID,signInMethod:O.GOOGLE_SIGN_IN_METHOD,idToken:e,accessToken:t})}static credentialFromResult(e){return O.credentialFromTaggedObject(e)}static credentialFromError(e){return O.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e)return null;const{oauthIdToken:t,oauthAccessToken:n}=e;if(!t&&!n)return null;try{return O.credential(t,n)}catch{return null}}}O.GOOGLE_SIGN_IN_METHOD="google.com";O.PROVIDER_ID="google.com";/**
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
 */class Y extends Ge{constructor(){super("github.com")}static credential(e){return de._fromParams({providerId:Y.PROVIDER_ID,signInMethod:Y.GITHUB_SIGN_IN_METHOD,accessToken:e})}static credentialFromResult(e){return Y.credentialFromTaggedObject(e)}static credentialFromError(e){return Y.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e||!("oauthAccessToken"in e)||!e.oauthAccessToken)return null;try{return Y.credential(e.oauthAccessToken)}catch{return null}}}Y.GITHUB_SIGN_IN_METHOD="github.com";Y.PROVIDER_ID="github.com";/**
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
 */class X extends Ge{constructor(){super("twitter.com")}static credential(e,t){return de._fromParams({providerId:X.PROVIDER_ID,signInMethod:X.TWITTER_SIGN_IN_METHOD,oauthToken:e,oauthTokenSecret:t})}static credentialFromResult(e){return X.credentialFromTaggedObject(e)}static credentialFromError(e){return X.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e)return null;const{oauthAccessToken:t,oauthTokenSecret:n}=e;if(!t||!n)return null;try{return X.credential(t,n)}catch{return null}}}X.TWITTER_SIGN_IN_METHOD="twitter.com";X.PROVIDER_ID="twitter.com";/**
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
 */class ve{constructor(e){this.user=e.user,this.providerId=e.providerId,this._tokenResponse=e._tokenResponse,this.operationType=e.operationType}static async _fromIdTokenResponse(e,t,n,r=!1){const i=await D._fromIdTokenResponse(e,n,r),o=ms(n);return new ve({user:i,providerId:o,_tokenResponse:n,operationType:t})}static async _forOperation(e,t,n){await e._updateTokensIfNecessary(n,!0);const r=ms(n);return new ve({user:e,providerId:r,_tokenResponse:n,operationType:t})}}function ms(s){return s.providerId?s.providerId:"phoneNumber"in s?"phone":null}/**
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
 */class tt extends Z{constructor(e,t,n,r){super(t.code,t.message),this.operationType=n,this.user=r,Object.setPrototypeOf(this,tt.prototype),this.customData={appName:e.name,tenantId:e.tenantId??void 0,_serverResponse:t.customData._serverResponse,operationType:n}}static _fromErrorAndOperation(e,t,n,r){return new tt(e,t,n,r)}}function sn(s,e,t,n){return(e==="reauthenticate"?t._getReauthenticationResolver(s):t._getIdTokenResponse(s)).catch(i=>{throw i.code==="auth/multi-factor-auth-required"?tt._fromErrorAndOperation(s,i,e,n):i})}async function qi(s,e,t=!1){const n=await Re(s,e._linkToIdToken(s.auth,await s.getIdToken()),t);return ve._forOperation(s,"link",n)}/**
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
 */async function Ji(s,e,t=!1){const{auth:n}=s;if(R(n.app))return Promise.reject(le(n));const r="reauthenticate";try{const i=await Re(s,sn(n,r,e,s),t);p(i.idToken,n,"internal-error");const o=Ot(i.idToken);p(o,n,"internal-error");const{sub:l}=o;return p(s.uid===l,n,"user-mismatch"),ve._forOperation(s,r,i)}catch(i){throw i?.code==="auth/user-not-found"&&M(n,"user-mismatch"),i}}/**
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
 */async function Yi(s,e,t=!1){if(R(s.app))return Promise.reject(le(s));const n="signIn",r=await sn(s,n,e),i=await ve._fromIdTokenResponse(s,n,r);return t||await s._updateCurrentUser(i.user),i}function Xi(s,e,t,n){return ee(s).onIdTokenChanged(e,t,n)}function Qi(s,e,t){return ee(s).beforeAuthStateChanged(e,t)}function Zi(s,e,t,n){return ee(s).onAuthStateChanged(e,t,n)}function ea(s){return ee(s).signOut()}const st="__sak";/**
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
 */class nn{constructor(e,t){this.storageRetriever=e,this.type=t}_isAvailable(){try{return this.storage?(this.storage.setItem(st,"1"),this.storage.removeItem(st),Promise.resolve(!0)):Promise.resolve(!1)}catch{return Promise.resolve(!1)}}_set(e,t){return this.storage.setItem(e,JSON.stringify(t)),Promise.resolve()}_get(e){const t=this.storage.getItem(e);return Promise.resolve(t?JSON.parse(t):null)}_remove(e){return this.storage.removeItem(e),Promise.resolve()}get storage(){return this.storageRetriever()}}/**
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
 */const ta=1e3,sa=10;class rn extends nn{constructor(){super(()=>window.localStorage,"LOCAL"),this.boundEventHandler=(e,t)=>this.onStorageEvent(e,t),this.listeners={},this.localCache={},this.pollTimer=null,this.fallbackToPolling=Qs(),this._shouldAllowMigration=!0}forAllChangedKeys(e){for(const t of Object.keys(this.listeners)){const n=this.storage.getItem(t),r=this.localCache[t];n!==r&&e(t,r,n)}}onStorageEvent(e,t=!1){if(!e.key){this.forAllChangedKeys((o,l,c)=>{this.notifyListeners(o,c)});return}const n=e.key;t?this.detachListener():this.stopPolling();const r=()=>{const o=this.storage.getItem(n);!t&&this.localCache[n]===o||this.notifyListeners(n,o)},i=this.storage.getItem(n);Ci()&&i!==e.newValue&&e.newValue!==e.oldValue?setTimeout(r,sa):r()}notifyListeners(e,t){this.localCache[e]=t;const n=this.listeners[e];if(n)for(const r of Array.from(n))r(t&&JSON.parse(t))}startPolling(){this.stopPolling(),this.pollTimer=setInterval(()=>{this.forAllChangedKeys((e,t,n)=>{this.onStorageEvent(new StorageEvent("storage",{key:e,oldValue:t,newValue:n}),!0)})},ta)}stopPolling(){this.pollTimer&&(clearInterval(this.pollTimer),this.pollTimer=null)}attachListener(){window.addEventListener("storage",this.boundEventHandler)}detachListener(){window.removeEventListener("storage",this.boundEventHandler)}_addListener(e,t){Object.keys(this.listeners).length===0&&(this.fallbackToPolling?this.startPolling():this.attachListener()),this.listeners[e]||(this.listeners[e]=new Set,this.localCache[e]=this.storage.getItem(e)),this.listeners[e].add(t)}_removeListener(e,t){this.listeners[e]&&(this.listeners[e].delete(t),this.listeners[e].size===0&&delete this.listeners[e]),Object.keys(this.listeners).length===0&&(this.detachListener(),this.stopPolling())}async _set(e,t){await super._set(e,t),this.localCache[e]=JSON.stringify(t)}async _get(e){const t=await super._get(e);return this.localCache[e]=JSON.stringify(t),t}async _remove(e){await super._remove(e),delete this.localCache[e]}}rn.type="LOCAL";const na=rn;/**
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
 */class an extends nn{constructor(){super(()=>window.sessionStorage,"SESSION")}_addListener(e,t){}_removeListener(e,t){}}an.type="SESSION";const on=an;/**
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
 */function ra(s){return Promise.all(s.map(async e=>{try{return{fulfilled:!0,value:await e}}catch(t){return{fulfilled:!1,reason:t}}}))}/**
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
 */class at{constructor(e){this.eventTarget=e,this.handlersMap={},this.boundEventHandler=this.handleEvent.bind(this)}static _getInstance(e){const t=this.receivers.find(r=>r.isListeningto(e));if(t)return t;const n=new at(e);return this.receivers.push(n),n}isListeningto(e){return this.eventTarget===e}async handleEvent(e){const t=e,{eventId:n,eventType:r,data:i}=t.data,o=this.handlersMap[r];if(!o?.size)return;t.ports[0].postMessage({status:"ack",eventId:n,eventType:r});const l=Array.from(o).map(async d=>d(t.origin,i)),c=await ra(l);t.ports[0].postMessage({status:"done",eventId:n,eventType:r,response:c})}_subscribe(e,t){Object.keys(this.handlersMap).length===0&&this.eventTarget.addEventListener("message",this.boundEventHandler),this.handlersMap[e]||(this.handlersMap[e]=new Set),this.handlersMap[e].add(t)}_unsubscribe(e,t){this.handlersMap[e]&&t&&this.handlersMap[e].delete(t),(!t||this.handlersMap[e].size===0)&&delete this.handlersMap[e],Object.keys(this.handlersMap).length===0&&this.eventTarget.removeEventListener("message",this.boundEventHandler)}}at.receivers=[];/**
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
 */function Gt(s="",e=10){let t="";for(let n=0;n<e;n++)t+=Math.floor(Math.random()*10);return s+t}/**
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
 */class ia{constructor(e){this.target=e,this.handlers=new Set}removeMessageHandler(e){e.messageChannel&&(e.messageChannel.port1.removeEventListener("message",e.onMessage),e.messageChannel.port1.close()),this.handlers.delete(e)}async _send(e,t,n=50){const r=typeof MessageChannel<"u"?new MessageChannel:null;if(!r)throw new Error("connection_unavailable");let i,o;return new Promise((l,c)=>{const d=Gt("",20);r.port1.start();const m=setTimeout(()=>{c(new Error("unsupported_event"))},n);o={messageChannel:r,onMessage(g){const w=g;if(w.data.eventId===d)switch(w.data.status){case"ack":clearTimeout(m),i=setTimeout(()=>{c(new Error("timeout"))},3e3);break;case"done":clearTimeout(i),l(w.data.response);break;default:clearTimeout(m),clearTimeout(i),c(new Error("invalid_response"));break}}},this.handlers.add(o),r.port1.addEventListener("message",o.onMessage),this.target.postMessage({eventType:e,eventId:d,data:t},[r.port2])}).finally(()=>{o&&this.removeMessageHandler(o)})}}/**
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
 */function L(){return window}function aa(s){L().location.href=s}/**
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
 */function ln(){return typeof L().WorkerGlobalScope<"u"&&typeof L().importScripts=="function"}async function oa(){if(!navigator?.serviceWorker)return null;try{return(await navigator.serviceWorker.ready).active}catch{return null}}function la(){return navigator?.serviceWorker?.controller||null}function ca(){return ln()?self:null}/**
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
 */const cn="firebaseLocalStorageDb",ua=1,nt="firebaseLocalStorage",un="fbase_key";class Ue{constructor(e){this.request=e}toPromise(){return new Promise((e,t)=>{this.request.addEventListener("success",()=>{e(this.request.result)}),this.request.addEventListener("error",()=>{t(this.request.error)})})}}function ot(s,e){return s.transaction([nt],e?"readwrite":"readonly").objectStore(nt)}function da(){const s=indexedDB.deleteDatabase(cn);return new Ue(s).toPromise()}function dn(){const s=indexedDB.open(cn,ua);return new Promise((e,t)=>{s.addEventListener("error",()=>{t(s.error)}),s.addEventListener("upgradeneeded",()=>{const n=s.result;try{n.createObjectStore(nt,{keyPath:un})}catch(r){t(r)}}),s.addEventListener("success",async()=>{const n=s.result;n.objectStoreNames.contains(nt)?e(n):(n.close(),await da(),e(await dn()))})})}async function fs(s,e,t){const n=ot(s,!0).put({[un]:e,value:t});return new Ue(n).toPromise()}async function ha(s,e){const t=ot(s,!1).get(e),n=await new Ue(t).toPromise();return n===void 0?null:n.value}function gs(s,e){const t=ot(s,!0).delete(e);return new Ue(t).toPromise()}const pa=800,ma=3;class hn{registerLifecycleListeners(){typeof window<"u"&&typeof window.addEventListener=="function"&&(window.addEventListener("pagehide",this.onPageHide),window.addEventListener("pageshow",this.onPageShow))}unregisterLifecycleListeners(){typeof window<"u"&&typeof window.removeEventListener=="function"&&(window.removeEventListener("pagehide",this.onPageHide),window.removeEventListener("pageshow",this.onPageShow))}constructor(){this.type="LOCAL",this.dbPromise=null,this._shouldAllowMigration=!0,this.listeners={},this.localCache={},this.pollTimer=null,this.isClosing=!1,this.pendingWrites=0,this.receiver=null,this.sender=null,this.serviceWorkerReceiverAvailable=!1,this.activeServiceWorker=null,this.onPageHide=()=>{this.isClosing=!0,this.stopPolling(),this.dbPromise&&(this.dbPromise.then(e=>e.close()).catch(()=>{}),this.dbPromise=null)},this.onPageShow=()=>{this.isClosing&&(this.isClosing=!1,Object.keys(this.listeners).length>0&&this.startPolling())},this._workerInitializationPromise=this.initializeServiceWorkerMessaging().then(()=>{},()=>{})}async _openDb(){return this.dbPromise?this.dbPromise:(this.dbPromise=dn(),this.dbPromise.catch(()=>{this.dbPromise=null}),this.dbPromise)}async _withRetries(e){let t=0;for(;;)try{const n=await this._openDb();return await e(n)}catch(n){if(t++>ma)throw n;if(this.dbPromise){const r=this.dbPromise;this.dbPromise=null;try{(await r).close()}catch{}}}}async initializeServiceWorkerMessaging(){return ln()?this.initializeReceiver():this.initializeSender()}async initializeReceiver(){this.receiver=at._getInstance(ca()),this.receiver._subscribe("keyChanged",async(e,t)=>({keyProcessed:(await this._poll()).includes(t.key)})),this.receiver._subscribe("ping",async(e,t)=>["keyChanged"])}async initializeSender(){if(this.activeServiceWorker=await oa(),!this.activeServiceWorker)return;this.sender=new ia(this.activeServiceWorker);const e=await this.sender._send("ping",{},800);e&&e[0]?.fulfilled&&e[0]?.value.includes("keyChanged")&&(this.serviceWorkerReceiverAvailable=!0)}async notifyServiceWorker(e){if(!(!this.sender||!this.activeServiceWorker||la()!==this.activeServiceWorker))try{await this.sender._send("keyChanged",{key:e},this.serviceWorkerReceiverAvailable?800:50)}catch{}}async _isAvailable(){try{return indexedDB?(await this._withRetries(async e=>{await fs(e,st,"1"),await gs(e,st)}),!0):!1}catch{}return!1}async _withPendingWrite(e){this.pendingWrites++;try{await e()}finally{this.pendingWrites--}}async _set(e,t){return this._withPendingWrite(async()=>(await this._withRetries(n=>fs(n,e,t)),this.localCache[e]=t,this.notifyServiceWorker(e)))}async _get(e){const t=await this._withRetries(n=>ha(n,e));return this.localCache[e]=t,t}async _remove(e){return this._withPendingWrite(async()=>(await this._withRetries(t=>gs(t,e)),delete this.localCache[e],this.notifyServiceWorker(e)))}async _poll(){if(this.isClosing)return[];try{const e=await this._withRetries(r=>{const i=ot(r,!1).getAll();return new Ue(i).toPromise()});if(this.isClosing)return[];if(!e)return[];if(this.pendingWrites!==0)return[];const t=[],n=new Set;if(e.length!==0)for(const{fbase_key:r,value:i}of e)n.add(r),JSON.stringify(this.localCache[r])!==JSON.stringify(i)&&(this.notifyListeners(r,i),t.push(r));for(const r of Object.keys(this.localCache))this.localCache[r]&&!n.has(r)&&(this.notifyListeners(r,null),t.push(r));return t}catch(e){return this.isClosing||Ke(`Firebase Auth cross-tab polling failed with error: ${e}`),[]}}notifyListeners(e,t){this.localCache[e]=t;const n=this.listeners[e];if(n)for(const r of Array.from(n))r(t)}startPolling(){this.stopPolling(),this.pollTimer=setInterval(async()=>this._poll(),pa)}stopPolling(){this.pollTimer&&(clearInterval(this.pollTimer),this.pollTimer=null)}_addListener(e,t){Object.keys(this.listeners).length===0&&(this.startPolling(),this.registerLifecycleListeners()),this.listeners[e]||(this.listeners[e]=new Set,this._get(e)),this.listeners[e].add(t)}_removeListener(e,t){this.listeners[e]&&(this.listeners[e].delete(t),this.listeners[e].size===0&&delete this.listeners[e]),Object.keys(this.listeners).length===0&&(this.stopPolling(),this.unregisterLifecycleListeners())}}hn.type="LOCAL";const fa=hn;new je(3e4,6e4);/**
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
 */function pn(s,e){return e?H(e):(p(s._popupRedirectResolver,s,"argument-error"),s._popupRedirectResolver)}/**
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
 */class Ut extends tn{constructor(e){super("custom","custom"),this.params=e}_getIdTokenResponse(e){return be(e,this._buildIdpRequest())}_linkToIdToken(e,t){return be(e,this._buildIdpRequest(t))}_getReauthenticationResolver(e){return be(e,this._buildIdpRequest())}_buildIdpRequest(e){const t={requestUri:this.params.requestUri,sessionId:this.params.sessionId,postBody:this.params.postBody,tenantId:this.params.tenantId,pendingToken:this.params.pendingToken,returnSecureToken:!0,returnIdpCredential:!0};return e&&(t.idToken=e),t}}function ga(s){return Yi(s.auth,new Ut(s),s.bypassAuthState)}function ba(s){const{auth:e,user:t}=s;return p(t,e,"internal-error"),Ji(t,new Ut(s),s.bypassAuthState)}async function Na(s){const{auth:e,user:t}=s;return p(t,e,"internal-error"),qi(t,new Ut(s),s.bypassAuthState)}/**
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
 */class mn{constructor(e,t,n,r,i=!1){this.auth=e,this.resolver=n,this.user=r,this.bypassAuthState=i,this.pendingPromise=null,this.eventManager=null,this.filter=Array.isArray(t)?t:[t]}execute(){return new Promise(async(e,t)=>{this.pendingPromise={resolve:e,reject:t};try{this.eventManager=await this.resolver._initialize(this.auth),await this.onExecution(),this.eventManager.registerConsumer(this)}catch(n){this.reject(n)}})}async onAuthEvent(e){const{urlResponse:t,sessionId:n,postBody:r,tenantId:i,error:o,type:l}=e;if(o){this.reject(o);return}const c={auth:this.auth,requestUri:t,sessionId:n,tenantId:i||void 0,postBody:r||void 0,user:this.user,bypassAuthState:this.bypassAuthState};try{this.resolve(await this.getIdpTask(l)(c))}catch(d){this.reject(d)}}onError(e){this.reject(e)}getIdpTask(e){switch(e){case"signInViaPopup":case"signInViaRedirect":return ga;case"linkViaPopup":case"linkViaRedirect":return Na;case"reauthViaPopup":case"reauthViaRedirect":return ba;default:M(this.auth,"internal-error")}}resolve(e){W(this.pendingPromise,"Pending promise was never set"),this.pendingPromise.resolve(e),this.unregisterAndCleanUp()}reject(e){W(this.pendingPromise,"Pending promise was never set"),this.pendingPromise.reject(e),this.unregisterAndCleanUp()}unregisterAndCleanUp(){this.eventManager&&this.eventManager.unregisterConsumer(this),this.pendingPromise=null,this.cleanUp()}}/**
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
 */const wa=new je(2e3,1e4);async function va(s,e,t){if(R(s.app))return Promise.reject(P(s,"operation-not-supported-in-this-environment"));const n=it(s);mi(s,e,jt);const r=pn(n,t);return new oe(n,"signInViaPopup",e,r).executeNotNull()}class oe extends mn{constructor(e,t,n,r,i){super(e,t,r,i),this.provider=n,this.authWindow=null,this.pollId=null,oe.currentPopupAction&&oe.currentPopupAction.cancel(),oe.currentPopupAction=this}async executeNotNull(){const e=await this.execute();return p(e,this.auth,"internal-error"),e}async onExecution(){W(this.filter.length===1,"Popup operations only handle one event");const e=Gt();this.authWindow=await this.resolver._openPopup(this.auth,this.provider,this.filter[0],e),this.authWindow.associatedEvent=e,this.resolver._originValidation(this.auth).catch(t=>{this.reject(t)}),this.resolver._isIframeWebStorageSupported(this.auth,t=>{t||this.reject(P(this.auth,"web-storage-unsupported"))}),this.pollUserCancellation()}get eventId(){return this.authWindow?.associatedEvent||null}cancel(){this.reject(P(this.auth,"cancelled-popup-request"))}cleanUp(){this.authWindow&&this.authWindow.close(),this.pollId&&window.clearTimeout(this.pollId),this.authWindow=null,this.pollId=null,oe.currentPopupAction=null}pollUserCancellation(){const e=()=>{if(this.authWindow?.window?.closed){this.pollId=window.setTimeout(()=>{this.pollId=null,this.reject(P(this.auth,"popup-closed-by-user"))},8e3);return}this.pollId=window.setTimeout(e,wa.get())};e()}}oe.currentPopupAction=null;/**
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
 */const ya="pendingRedirect",Ye=new Map;class Sa extends mn{constructor(e,t,n=!1){super(e,["signInViaRedirect","linkViaRedirect","reauthViaRedirect","unknown"],t,void 0,n),this.eventId=null}async execute(){let e=Ye.get(this.auth._key());if(!e){try{const n=await xa(this.resolver,this.auth)?await super.execute():null;e=()=>Promise.resolve(n)}catch(t){e=()=>Promise.reject(t)}Ye.set(this.auth._key(),e)}return this.bypassAuthState||Ye.set(this.auth._key(),()=>Promise.resolve(null)),e()}async onAuthEvent(e){if(e.type==="signInViaRedirect")return super.onAuthEvent(e);if(e.type==="unknown"){this.resolve(null);return}if(e.eventId){const t=await this.auth._redirectUserForId(e.eventId);if(t)return this.user=t,super.onAuthEvent(e);this.resolve(null)}}async onExecution(){}cleanUp(){}}async function xa(s,e){const t=_a(e),n=Ia(s);if(!await n._isAvailable())return!1;const r=await n._get(t)==="true";return await n._remove(t),r}function Ea(s,e){Ye.set(s._key(),e)}function Ia(s){return H(s._redirectPersistence)}function _a(s){return Je(ya,s.config.apiKey,s.name)}async function ka(s,e,t=!1){if(R(s.app))return Promise.reject(le(s));const n=it(s),r=pn(n,e),o=await new Sa(n,r,t).execute();return o&&!t&&(delete o.user._redirectEventId,await n._persistUserIfCurrent(o.user),await n._setRedirectUser(null,e)),o}/**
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
 */const Ta=600*1e3;class Da{constructor(e){this.auth=e,this.cachedEventUids=new Set,this.consumers=new Set,this.queuedRedirectEvent=null,this.hasHandledPotentialRedirect=!1,this.lastProcessedEventTime=Date.now()}registerConsumer(e){this.consumers.add(e),this.queuedRedirectEvent&&this.isEventForConsumer(this.queuedRedirectEvent,e)&&(this.sendToConsumer(this.queuedRedirectEvent,e),this.saveEventToCache(this.queuedRedirectEvent),this.queuedRedirectEvent=null)}unregisterConsumer(e){this.consumers.delete(e)}onEvent(e){if(this.hasEventBeenHandled(e))return!1;let t=!1;return this.consumers.forEach(n=>{this.isEventForConsumer(e,n)&&(t=!0,this.sendToConsumer(e,n),this.saveEventToCache(e))}),this.hasHandledPotentialRedirect||!Pa(e)||(this.hasHandledPotentialRedirect=!0,t||(this.queuedRedirectEvent=e,t=!0)),t}sendToConsumer(e,t){if(e.error&&!fn(e)){const n=e.error.code?.split("auth/")[1]||"internal-error";t.onError(P(this.auth,n))}else t.onAuthEvent(e)}isEventForConsumer(e,t){const n=t.eventId===null||!!e.eventId&&e.eventId===t.eventId;return t.filter.includes(e.type)&&n}hasEventBeenHandled(e){return Date.now()-this.lastProcessedEventTime>=Ta&&this.cachedEventUids.clear(),this.cachedEventUids.has(bs(e))}saveEventToCache(e){this.cachedEventUids.add(bs(e)),this.lastProcessedEventTime=Date.now()}}function bs(s){return[s.type,s.eventId,s.sessionId,s.tenantId].filter(e=>e).join("-")}function fn({type:s,error:e}){return s==="unknown"&&e?.code==="auth/no-auth-event"}function Pa(s){switch(s.type){case"signInViaRedirect":case"linkViaRedirect":case"reauthViaRedirect":return!0;case"unknown":return fn(s);default:return!1}}/**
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
 */async function Aa(s,e={}){return ye(s,"GET","/v1/projects",e)}/**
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
 */const Ca=/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/,Va=/^https?/;async function Ra(s){if(s.config.emulator)return;const{authorizedDomains:e}=await Aa(s);for(const t of e)try{if(Oa(t))return}catch{}M(s,"unauthorized-domain")}function Oa(s){const e=_t(),{protocol:t,hostname:n}=new URL(e);if(s.startsWith("chrome-extension://")){const o=new URL(s);return o.hostname===""&&n===""?t==="chrome-extension:"&&s.replace("chrome-extension://","")===e.replace("chrome-extension://",""):t==="chrome-extension:"&&o.hostname===n}if(!Va.test(t))return!1;if(Ca.test(s))return n===s;const r=s.replace(/\./g,"\\.");return new RegExp("^(.+\\."+r+"|"+r+")$","i").test(n)}/**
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
 */const La=new je(3e4,6e4);function Ns(){const s=L().___jsl;if(s?.H){for(const e of Object.keys(s.H))if(s.H[e].r=s.H[e].r||[],s.H[e].L=s.H[e].L||[],s.H[e].r=[...s.H[e].L],s.CP)for(let t=0;t<s.CP.length;t++)s.CP[t]=null}}function Ma(s){return new Promise((e,t)=>{function n(){Ns(),gapi.load("gapi.iframes",{callback:()=>{e(gapi.iframes.getContext())},ontimeout:()=>{Ns(),t(P(s,"network-request-failed"))},timeout:La.get()})}if(L().gapi?.iframes?.Iframe)e(gapi.iframes.getContext());else if(L().gapi?.load)n();else{const r=Bi("iframefcb");return L()[r]=()=>{gapi.load?n():t(P(s,"network-request-failed"))},Gi(`${Ui()}?onload=${r}`).catch(i=>t(i))}}).catch(e=>{throw Xe=null,e})}let Xe=null;function ja(s){return Xe=Xe||Ma(s),Xe}/**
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
 */const Ga=new je(5e3,15e3),Ua="__/auth/iframe",Ba="emulator/auth/iframe",$a={style:{position:"absolute",top:"-100px",width:"1px",height:"1px"},"aria-hidden":"true",tabindex:"-1"},Fa=new Map([["identitytoolkit.googleapis.com","p"],["staging-identitytoolkit.sandbox.googleapis.com","s"],["test-identitytoolkit.sandbox.googleapis.com","t"]]);function Ha(s){const e=s.config;p(e.authDomain,s,"auth-domain-config-required");const t=e.emulator?Vt(e,Ba):`https://${s.config.authDomain}/${Ua}`,n={apiKey:e.apiKey,appName:s.name,v:Me},r=Fa.get(s.config.apiHost);r&&(n.eid=r);const i=s._getFrameworks();return i.length&&(n.fw=i.join(",")),`${t}?${Le(n).slice(1)}`}async function za(s){const e=await ja(s),t=L().gapi;return p(t,s,"internal-error"),e.open({where:document.body,url:Ha(s),messageHandlersFilter:t.iframes.CROSS_ORIGIN_IFRAMES_FILTER,attributes:$a,dontclear:!0},n=>new Promise(async(r,i)=>{await n.restyle({setHideOnLeave:!1});const o=P(s,"network-request-failed"),l=L().setTimeout(()=>{i(o)},Ga.get());function c(){L().clearTimeout(l),r(n)}n.ping(c).then(c,()=>{i(o)})}))}/**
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
 */const Wa={location:"yes",resizable:"yes",statusbar:"yes",toolbar:"no"},Ka=500,qa=600,Ja="_blank",Ya="http://localhost";class ws{constructor(e){this.window=e,this.associatedEvent=null}close(){if(this.window)try{this.window.close()}catch{}}}function Xa(s,e,t,n=Ka,r=qa){const i=Math.max((window.screen.availHeight-r)/2,0).toString(),o=Math.max((window.screen.availWidth-n)/2,0).toString();let l="";const c={...Wa,width:n.toString(),height:r.toString(),top:i,left:o},d=E().toLowerCase();t&&(l=Ks(d)?Ja:t),zs(d)&&(e=e||Ya,c.scrollbars="yes");const m=Object.entries(c).reduce((w,[f,N])=>`${w}${f}=${N},`,"");if(Ai(d)&&l!=="_self")return Qa(e||"",l),new ws(null);const g=window.open(e||"",l,m);p(g,s,"popup-blocked");try{g.focus()}catch{}return new ws(g)}function Qa(s,e){const t=document.createElement("a");t.href=s,t.target=e;const n=document.createEvent("MouseEvent");n.initMouseEvent("click",!0,!0,window,1,0,0,0,0,!1,!1,!1,!1,1,null),t.dispatchEvent(n)}/**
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
 */const Za="__/auth/handler",eo="emulator/auth/handler",to=encodeURIComponent("fac");async function vs(s,e,t,n,r,i){p(s.config.authDomain,s,"auth-domain-config-required"),p(s.config.apiKey,s,"invalid-api-key");const o={apiKey:s.config.apiKey,appName:s.name,authType:t,redirectUrl:n,v:Me,eventId:r};if(e instanceof jt){e.setDefaultLanguage(s.languageCode),o.providerId=e.providerId||"",Xn(e.getCustomParameters())||(o.customParameters=JSON.stringify(e.getCustomParameters()));for(const[m,g]of Object.entries({}))o[m]=g}if(e instanceof Ge){const m=e.getScopes().filter(g=>g!=="");m.length>0&&(o.scopes=m.join(","))}s.tenantId&&(o.tid=s.tenantId);const l=o;for(const m of Object.keys(l))l[m]===void 0&&delete l[m];const c=await s._getAppCheckToken(),d=c?`#${to}=${encodeURIComponent(c)}`:"";return`${so(s)}?${Le(l).slice(1)}${d}`}function so({config:s}){return s.emulator?Vt(s,eo):`https://${s.authDomain}/${Za}`}/**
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
 */const vt="webStorageSupport";class no{constructor(){this.eventManagers={},this.iframes={},this.originValidationPromises={},this._redirectPersistence=on,this._completeRedirectFn=ka,this._overrideRedirectResult=Ea}async _openPopup(e,t,n,r){W(this.eventManagers[e._key()]?.manager,"_initialize() not called before _openPopup()");const i=await vs(e,t,n,_t(),r);return Xa(e,i,Gt())}async _openRedirect(e,t,n,r){await this._originValidation(e);const i=await vs(e,t,n,_t(),r);return aa(i),new Promise(()=>{})}_initialize(e){const t=e._key();if(this.eventManagers[t]){const{manager:r,promise:i}=this.eventManagers[t];return r?Promise.resolve(r):(W(i,"If manager is not set, promise should be"),i)}const n=this.initAndGetManager(e);return this.eventManagers[t]={promise:n},n.catch(()=>{delete this.eventManagers[t]}),n}async initAndGetManager(e){const t=await za(e),n=new Da(e);return t.register("authEvent",r=>(p(r?.authEvent,e,"invalid-auth-event"),{status:n.onEvent(r.authEvent)?"ACK":"ERROR"}),gapi.iframes.CROSS_ORIGIN_IFRAMES_FILTER),this.eventManagers[e._key()]={manager:n},this.iframes[e._key()]=t,n}_isIframeWebStorageSupported(e,t){this.iframes[e._key()].send(vt,{type:vt},r=>{const i=r?.[0]?.[vt];i!==void 0&&t(!!i),M(e,"internal-error")},gapi.iframes.CROSS_ORIGIN_IFRAMES_FILTER)}_originValidation(e){const t=e._key();return this.originValidationPromises[t]||(this.originValidationPromises[t]=Ra(e)),this.originValidationPromises[t]}get _shouldInitProactively(){return Qs()||Ws()||Lt()}}const ro=no;var ys="@firebase/auth",Ss="1.13.6";/**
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
 */class io{constructor(e){this.auth=e,this.internalListeners=new Map}getUid(){return this.assertAuthConfigured(),this.auth.currentUser?.uid||null}async getToken(e){return this.assertAuthConfigured(),await this.auth._initializationPromise,this.auth.currentUser?{accessToken:await this.auth.currentUser.getIdToken(e)}:null}addAuthTokenListener(e){if(this.assertAuthConfigured(),this.internalListeners.has(e))return;const t=this.auth.onIdTokenChanged(n=>{e(n?.stsTokenManager.accessToken||null)});this.internalListeners.set(e,t),this.updateProactiveRefresh()}removeAuthTokenListener(e){this.assertAuthConfigured();const t=this.internalListeners.get(e);t&&(this.internalListeners.delete(e),t(),this.updateProactiveRefresh())}assertAuthConfigured(){p(this.auth._initializationPromise,"dependent-sdk-initialized-before-auth")}updateProactiveRefresh(){this.internalListeners.size>0?this.auth._startProactiveRefresh():this.auth._stopProactiveRefresh()}}/**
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
 */function ao(s){switch(s){case"Node":return"node";case"ReactNative":return"rn";case"Worker":return"webworker";case"Cordova":return"cordova";case"WebExtension":return"web-extension";default:return}}function oo(s){Ce(new we("auth",(e,{options:t})=>{const n=e.getProvider("app").getImmediate(),r=e.getProvider("heartbeat"),i=e.getProvider("app-check-internal"),{apiKey:o,authDomain:l}=n.options;p(o&&!o.includes(":"),"invalid-api-key",{appName:n.name});const c={apiKey:o,authDomain:l,clientPlatform:s,apiHost:"identitytoolkit.googleapis.com",tokenApiHost:"securetoken.googleapis.com",apiScheme:"https",sdkClientVersion:Zs(s)},d=new Mi(n,r,i,c);return Fi(d,t),d},"PUBLIC").setInstantiationMode("EXPLICIT").setInstanceCreatedCallback((e,t,n)=>{e.getProvider("auth-internal").initialize()})),Ce(new we("auth-internal",e=>{const t=it(e.getProvider("auth").getImmediate());return(n=>new io(n))(t)},"PRIVATE").setInstantiationMode("EXPLICIT")),fe(ys,Ss,ao(s)),fe(ys,Ss,"esm2020")}/**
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
 */const lo=300,co=Ds("authIdTokenMaxAge")||lo;let xs=null;const uo=s=>async e=>{const t=e&&await e.getIdTokenResult(),n=t&&(new Date().getTime()-Date.parse(t.issuedAtTime))/1e3;if(n&&n>co)return;const r=t?.token;xs!==r&&(xs=r,await fetch(s,{method:r?"POST":"DELETE",headers:r?{Authorization:`Bearer ${r}`}:{}}))};function ho(s=Os()){const e=Vs(s,"auth");if(e.isInitialized())return e.getImmediate();const t=$i(s,{popupRedirectResolver:ro,persistence:[fa,na,on]}),n=Ds("authTokenSyncURL");if(n&&typeof isSecureContext=="boolean"&&isSecureContext){const i=new URL(n,location.origin);if(location.origin===i.origin){const o=uo(i.toString());Qi(t,o,()=>o(t.currentUser)),Xi(t,l=>o(l))}}const r=Un("auth");return r&&Hi(t,`http://${r}`),t}function po(){return document.getElementsByTagName("head")?.[0]??document}ji({loadJS(s){return new Promise((e,t)=>{const n=document.createElement("script");n.setAttribute("src",s),n.onload=e,n.onerror=r=>{const i=P("internal-error");i.customData=r,t(i)},n.type="text/javascript",n.charset="UTF-8",po().appendChild(n)})},gapiScript:"https://apis.google.com/js/api.js",recaptchaV2Script:"https://www.google.com/recaptcha/api.js",recaptchaEnterpriseScript:"https://www.google.com/recaptcha/enterprise.js?render="});oo("Browser");const mo="gen-lang-client-0442697818",fo="1:74472722540:web:387c1f13aed86ff1020849",go="AIzaSyBeRli5OSdJEy5OE2QL5FbcG-u47fOs6wc",bo="gen-lang-client-0442697818.firebaseapp.com",No="gen-lang-client-0442697818.firebasestorage.app",wo="74472722540",vo="",yo="74472722540-gh3pinr7r4ng0kqljbcbv5o001pbrq32.apps.googleusercontent.com",So="",xo={projectId:mo,appId:fo,apiKey:go,authDomain:bo,storageBucket:No,messagingSenderId:wo,measurementId:vo,oAuthClientId:yo,recaptchaSiteKey:So},Eo=ei().length===0?Rs(xo):Os(),Bt=ho(Eo),Io=["https://www.googleapis.com/auth/drive","https://www.googleapis.com/auth/drive.file","https://www.googleapis.com/auth/drive.readonly","https://www.googleapis.com/auth/spreadsheets","https://www.googleapis.com/auth/spreadsheets.readonly"],$t=new O;Io.forEach(s=>$t.addScope(s));$t.setCustomParameters({prompt:"select_account"});let Tt=!1,ue=null;const _o=(s,e)=>Zi(Bt,async t=>{t?ue?s&&s(t,ue):Tt||e&&e():(ue=null,e&&e())});function gn(s){const e=s,t=e?.code||"",n=e?.message||"";return t==="auth/popup-closed-by-user"||n.includes("auth/popup-closed-by-user")?{code:"auth/popup-closed-by-user",message:"Login dibatalkan, silakan coba lagi.",isCancelled:!0}:t==="auth/cancelled-popup-request"||n.includes("auth/cancelled-popup-request")?{code:"auth/cancelled-popup-request",message:"Permintaan login sebelumnya dibatalkan, silakan coba lagi.",isCancelled:!0}:t==="auth/popup-blocked"||n.includes("auth/popup-blocked")?{code:"auth/popup-blocked",message:"Pop-up login diblokir browser. Izinkan pop-up untuk situs ini lalu coba lagi.",isCancelled:!1}:t==="auth/network-request-failed"||n.includes("auth/network-request-failed")?{code:"auth/network-request-failed",message:"Koneksi internet terganggu saat login Google. Periksa jaringan lalu coba lagi.",isCancelled:!1}:t==="auth/unauthorized-domain"||n.includes("auth/unauthorized-domain")?{code:"auth/unauthorized-domain",message:"Domain aplikasi belum terdaftar di Firebase Auth. Hubungi pemilik toko.",isCancelled:!1}:{code:t||"auth/unknown",message:n||"Gagal login dengan akun Google. Pastikan pop-up diizinkan lalu coba lagi.",isCancelled:!1}}const ko=async()=>{try{Tt=!0;const s=await va(Bt,$t),e=O.credentialFromResult(s);if(!e?.accessToken)throw new Error("Gagal mendapatkan token akses Google dari Firebase Auth.");return ue=e.accessToken,{user:s.user,accessToken:ue}}catch(s){const e=gn(s);e.isCancelled||console.error("Sign in error:",s);const t=new Error(e.message);throw t.code=e.code,t.isCancelled=e.isCancelled,t}finally{Tt=!1}},To=async()=>ue,Do=async()=>{await ea(Bt),ue=null};async function Se(){const s=await To();if(!s)throw new Error("Sesi Google belum terhubung atau token kadaluarsa. Silakan login kembali dengan akun Google Anda.");return s}const Po=async()=>{const s=await Se(),e=encodeURIComponent("mimeType='application/vnd.google-apps.spreadsheet' and trashed=false"),t=encodeURIComponent("files(id,name,webViewLink,modifiedTime)"),n=`https://www.googleapis.com/drive/v3/files?q=${e}&fields=${t}&pageSize=25&orderBy=modifiedTime desc`,r=await fetch(n,{headers:{Authorization:`Bearer ${s}`}});if(!r.ok){const o=await r.json().catch(()=>({}));throw new Error(o?.error?.message||`Gagal mengambil daftar spreadsheet (${r.status})`)}return(await r.json()).files||[]},Ao=async(s,e=["Inventaris Material","Riwayat Transaksi","Pengeluaran","Pelanggan & Piutang"])=>{const t=await Se(),n={properties:{title:s},sheets:e.map(o=>({properties:{title:o,gridProperties:{frozenRowCount:1}}}))},r=await fetch("https://sheets.googleapis.com/v4/spreadsheets",{method:"POST",headers:{Authorization:`Bearer ${t}`,"Content-Type":"application/json"},body:JSON.stringify(n)});if(!r.ok){const o=await r.json().catch(()=>({}));throw new Error(o?.error?.message||`Gagal membuat spreadsheet baru (${r.status})`)}const i=await r.json();return{spreadsheetId:i.spreadsheetId,spreadsheetUrl:i.spreadsheetUrl||`https://docs.google.com/spreadsheets/d/${i.spreadsheetId}/edit`}},ie=async(s,e,t)=>{const n=await Se(),r=encodeURIComponent(e),i=`https://sheets.googleapis.com/v4/spreadsheets/${s}/values/${r}?valueInputOption=USER_ENTERED`,o=await fetch(i,{method:"PUT",headers:{Authorization:`Bearer ${n}`,"Content-Type":"application/json"},body:JSON.stringify({range:e,majorDimension:"ROWS",values:t})});if(!o.ok){const l=await o.json().catch(()=>({}));throw new Error(l?.error?.message||`Gagal menulis data ke Sheet (${o.status})`)}return await o.json()},Co=async(s,e)=>{const t=await Se(),n=encodeURIComponent(e),r=`https://sheets.googleapis.com/v4/spreadsheets/${s}/values/${n}`,i=await fetch(r,{headers:{Authorization:`Bearer ${t}`}});if(!i.ok){const l=await i.json().catch(()=>({}));throw new Error(l?.error?.message||`Gagal membaca data dari Sheet (${i.status})`)}return(await i.json()).values||[]},Vo=async s=>{const e=await Se(),t=`https://sheets.googleapis.com/v4/spreadsheets/${s}?fields=properties,sheets.properties`,n=await fetch(t,{headers:{Authorization:`Bearer ${e}`}});if(!n.ok){const r=await n.json().catch(()=>({}));throw new Error(r?.error?.message||`Gagal mengambil info spreadsheet (${n.status})`)}return await n.json()},Ro=async(s,e)=>{const t=await Se();if(!((await Vo(s)).sheets||[]).some(o=>o.properties?.title===e)){const o={requests:[{addSheet:{properties:{title:e,gridProperties:{frozenRowCount:1}}}}]};(await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${s}:batchUpdate`,{method:"POST",headers:{Authorization:`Bearer ${t}`,"Content-Type":"application/json"},body:JSON.stringify(o)})).ok||console.warn(`Could not add sheet ${e}, might already exist or permission error.`)}},Oo=async(s,e,t)=>{const{materials:n,transactions:r,expenses:i,customers:o,deposits:l,purchases:c,config:d}=s,m=new Date,g=m.toLocaleDateString("id-ID",{year:"numeric",month:"long",day:"numeric"}),w=t||`${d.name||"TB. ERINA"} - Database & Laporan (${g})`,f=["Ringkasan Toko","Inventaris Material","Riwayat Penjualan","Data Pelanggan & Piutang","Pengeluaran Toko","Beli Titip (Deposit)","Restock Kulakan"];let N=e,_="";if(N){_=`https://docs.google.com/spreadsheets/d/${N}/edit`;for(const u of f)await Ro(N,u)}else{const u=await Ao(w,f);N=u.spreadsheetId,_=u.spreadsheetUrl}const T=r.reduce((u,b)=>u+b.totalRevenue,0),A=r.reduce((u,b)=>u+b.totalCost,0),j=T-A,C=i.reduce((u,b)=>u+b.amount,0),he=j-C,pe=n.reduce((u,b)=>u+b.stock*b.purchasePrice,0),te=n.reduce((u,b)=>u+b.stock*b.sellingPrice,0),G=o.reduce((u,b)=>u+(b.debt||0),0),K=n.filter(u=>u.stock<=u.minStock).length,xe=[["RINGKASAN EKSEKUTIF KASIR & INVENTARIS TOKO BANGUNAN"],["Nama Toko",d.name||"TB. ERINA"],["Alamat",d.address||"-"],["No. Telepon / WA",d.phone||"-"],["Tanggal Sinkronisasi",m.toLocaleString("id-ID")],[""],["INDIKATOR KEUANGAN & BISNIS","NILAI (RP)","KETERANGAN"],["Total Omset Penjualan",T,`${r.length} Transaksi`],["Total HPP Penjualan",A,"Modal barang terjual"],["Laba Kotor",j,"Omset dikurangi HPP"],["Total Biaya Operasional",C,`${i.length} Catatan pengeluaran`],["Laba Bersih Toko",he,"Laba kotor dikurangi biaya operasional"],["Total Piutang Pelanggan",G,`${o.filter(u=>u.debt>0).length} Pelanggan belum lunas`],["Total Nilai Aset Stok (HPP)",pe,`${n.length} Macam barang di gudang`],["Potensi Omset Stok (Harga Jual)",te,"Nilai jual seluruh stok saat ini"],["Peringatan Stok Menipis",K,"Item berada di bawah batas minimum"]];await ie(N,"'Ringkasan Toko'!A1:C16",xe);const Be=["No","Kode Barang","Nama Material","Kategori","Stok Saat Ini","Satuan","Batas Min","Status Stok","Harga Beli / HPP (Rp)","Harga Jual (Rp)","Margin Keuntungan (Rp)","Persentase Margin","Total Nilai Aset (Rp)"],Ee=n.map((u,b)=>{const k=u.sellingPrice-u.purchasePrice,I=u.purchasePrice>0?`${(k/u.purchasePrice*100).toFixed(1)}%`:"0%",U=u.stock<=0?"HABIS":u.stock<=u.minStock?"MENIPIS":"AMAN";return[b+1,u.code,u.name,u.category,u.stock,u.unit,u.minStock,U,u.purchasePrice,u.sellingPrice,k,I,u.stock*u.purchasePrice]});await ie(N,"'Inventaris Material'!A1:M"+(Ee.length+1),[Be,...Ee]);const $e=["No","No Faktur","Tanggal & Jam","Nama Pelanggan","No HP","Alamat Pengiriman","Metode Bayar","Total Omset (Rp)","Total HPP (Rp)","Laba Bersih (Rp)","Jumlah Item","Rincian Muatan Material","Plat Armada / Sopir"],Ie=r.map((u,b)=>{const k=u.items.map(U=>`${U.name} (${U.quantity} ${U.unit})`).join("; "),I=[u.vehicleNumber,u.driverName].filter(Boolean).join(" - ")||"-";return[b+1,u.invoiceNumber,new Date(u.date).toLocaleString("id-ID"),u.customerName,u.customerPhone||"-",u.customerAddress||"-",u.paymentMethod,u.totalRevenue,u.totalCost,u.totalRevenue-u.totalCost,u.items.length,k,I]});await ie(N,"'Riwayat Penjualan'!A1:M"+(Ie.length+1),[$e,...Ie]);const Fe=["No","Nama Pelanggan / Mandor","Nomor Telepon / WA","Alamat Proyek / Domisili","Sisa Piutang (Rp)","Status Pembayaran"],_e=o.map((u,b)=>[b+1,u.name,u.phone||"-",u.address||"-",u.debt||0,u.debt>0?"MEMILIKI PIUTANG":"LUNAS"]);await ie(N,"'Data Pelanggan & Piutang'!A1:F"+(_e.length+1),[Fe,..._e]);const He=["No","Tanggal","Kategori Pengeluaran","Nominal (Rp)","Catatan / Keterangan"],se=i.map((u,b)=>[b+1,new Date(u.date).toLocaleDateString("id-ID"),u.category,u.amount,u.notes||"-"]);await ie(N,"'Pengeluaran Toko'!A1:E"+(se.length+1),[He,...se]);const ze=["No","No Faktur Ref","Tanggal","Nama Pelanggan","Daftar Barang Titip","Total Qty Titip","Qty Terambil","Status Titip"],ke=l.map((u,b)=>{const k=u.items.map(V=>`${V.name}: ${V.withdrawnQty}/${V.totalQty} ${V.unit}`).join("; "),I=u.items.reduce((V,ne)=>V+ne.totalQty,0),U=u.items.reduce((V,ne)=>V+ne.withdrawnQty,0);return[b+1,u.invoiceNumber,new Date(u.date).toLocaleDateString("id-ID"),u.customerName,k,I,U,u.status]});await ie(N,"'Beli Titip (Deposit)'!A1:H"+(ke.length+1),[ze,...ke]);const lt=["No","No PO","Tanggal","Nama Supplier","No HP Supplier","Metode Bayar","Status Bayar","Total Biaya (Rp)","Rincian Material"],Te=c.map((u,b)=>{const k=u.items.map(I=>`${I.materialName} (${I.quantity} ${I.unit} @ ${I.purchasePrice})`).join("; ");return[b+1,u.poNumber,new Date(u.date).toLocaleDateString("id-ID"),u.supplierName,u.supplierPhone||"-",u.paymentMethod,u.paymentStatus,u.totalCost,k]});return await ie(N,"'Restock Kulakan'!A1:I"+(Te.length+1),[lt,...Te]),{spreadsheetId:N,spreadsheetUrl:_}},Lo=async(s,e="Inventaris Material")=>{const t=await Co(s,`'${e}'!A1:N1000`);if(!t||t.length<2)throw new Error(`Sheet '${e}' tidak memiliki data baris yang cukup.`);const n=t[0].map(f=>String(f).trim().toLowerCase()),r=n.findIndex(f=>f.includes("kode")),i=n.findIndex(f=>f.includes("nama")),o=n.findIndex(f=>f.includes("kategori")),l=n.findIndex(f=>f.includes("stok saat ini")||f.includes("stok")),c=n.findIndex(f=>f.includes("satuan")),d=n.findIndex(f=>f.includes("batas min")||f.includes("min")),m=n.findIndex(f=>f.includes("harga beli")||f.includes("hpp")),g=n.findIndex(f=>f.includes("harga jual")),w=[];for(let f=1;f<t.length;f++){const N=t[f];if(!N||N.length===0||!N[i>=0?i:2])continue;const _=String(N[i>=0?i:2]||"").trim();if(!_)continue;const T=String(N[r>=0?r:1]||`MAT-${Date.now()}-${f}`).trim(),A=String(N[o>=0?o:3]||"Material Dasar").trim(),j=Number(String(N[l>=0?l:4]).replace(/[^0-9.-]+/g,""))||0,C=String(N[c>=0?c:5]||"Pcs").trim(),he=Number(String(N[d>=0?d:6]).replace(/[^0-9.-]+/g,""))||5,pe=Number(String(N[m>=0?m:8]).replace(/[^0-9.-]+/g,""))||0,te=Number(String(N[g>=0?g:9]).replace(/[^0-9.-]+/g,""))||0;let G=!0,K;_?te<0&&(G=!1,K="Harga jual tidak boleh negatif"):(G=!1,K="Nama barang kosong"),w.push({code:T,name:_,category:A,stock:j,minStock:he,unit:C,purchasePrice:pe,sellingPrice:te,isValid:G,validationError:K})}return w};function Bo({materials:s,setMaterials:e,customers:t,transactions:n,expenses:r,deposits:i,purchases:o,config:l,setConfig:c}){const[d,m]=y.useState(null),[g,w]=y.useState(!1),[f,N]=y.useState(!1),[_,T]=y.useState(null),[A,j]=y.useState(!1),[C,he]=y.useState([]),[pe,te]=y.useState(!1),[G,K]=y.useState(()=>localStorage.getItem("tberina_last_sheet_id")||""),[xe,Be]=y.useState(""),[Ee,$e]=y.useState(!1),[Ie,Fe]=y.useState(null),[_e,He]=y.useState(null),[se,ze]=y.useState("new"),[ke,lt]=y.useState(()=>{const h=new Date().toLocaleDateString("id-ID",{month:"short",year:"numeric"});return`${l.name||"TB. ERINA"} - Database & Laporan (${h})`}),[Te,u]=y.useState(!1),[b,k]=y.useState(null),[I,U]=y.useState("Inventaris Material"),[V,ne]=y.useState(!1),[Ft,ct]=y.useState(null),[Ht,zt]=y.useState(null);y.useEffect(()=>{const h=_o((S,B)=>{m(S),w(!0),T(null)},()=>{m(null),w(!1)});return()=>h()},[]),y.useEffect(()=>{g&&ut()},[g]);const ut=async()=>{te(!0);try{const h=await Po();he(h)}catch(h){console.error("Error fetching spreadsheets:",h)}finally{te(!1)}},bn=async()=>{if(!f){N(!0),T(null),j(!1);try{const h=await ko();h&&(m(h.user),w(!0))}catch(h){const S=gn(h);j(S.isCancelled),T(S.message),S.isCancelled||console.error("Sign in failed:",h)}finally{N(!1)}}},Nn=async()=>{await Do(),m(null),w(!1),he([])},wn=async()=>{$e(!0),He(null),Fe(null);try{const h={materials:s,transactions:n,expenses:r,customers:t,deposits:i,purchases:o,config:l},S=se==="existing"?xe.trim()||G:void 0,B=await Oo(h,S||void 0,ke.trim()||void 0);Fe(B.spreadsheetUrl),K(B.spreadsheetId),localStorage.setItem("tberina_last_sheet_id",B.spreadsheetId),await ut()}catch(h){console.error("Export failed:",h),He(h?.message||"Gagal mengekspor data ke Google Sheets.")}finally{$e(!1)}},vn=async()=>{u(!0),ct(null),zt(null),k(null);const h=xe.trim()||G;if(!h){ct("Pilih spreadsheet dari daftar atau masukkan ID spreadsheet terlebih dahulu."),u(!1);return}try{let S=h;if(h.includes("/d/")){const re=h.match(/\/d\/([a-zA-Z0-9-_]+)/);re&&re[1]&&(S=re[1])}const B=await Lo(S,I.trim()||"Inventaris Material");k(B)}catch(S){console.error("Preview error:",S),ct(S?.message||"Gagal membaca sheet. Pastikan nama tab sheet sesuai (contoh: Inventaris Material).")}finally{u(!1)}},yn=()=>{if(!b||b.length===0)return;const h=b.filter(re=>re.isValid);if(h.length===0){alert("Tidak ada data material yang valid untuk diimpor.");return}let S=0,B=0;e(re=>{const De=[...re];return h.forEach(x=>{const dt=De.findIndex(Wt=>Wt.code===x.code||Wt.name.toLowerCase()===x.name.toLowerCase());dt>=0?(De[dt]={...De[dt],code:x.code,name:x.name,category:x.category,stock:x.stock,minStock:x.minStock,unit:x.unit,purchasePrice:x.purchasePrice,sellingPrice:x.sellingPrice},S++):(De.push({id:`mat-${Date.now()}-${Math.random().toString(36).substr(2,5)}`,code:x.code,name:x.name,category:x.category,stock:x.stock,minStock:x.minStock,unit:x.unit,purchasePrice:x.purchasePrice,sellingPrice:x.sellingPrice}),B++)}),De}),ne(!1),k(null),zt(`Berhasil mengimpor! ${S} item diperbarui, ${B} item baru ditambahkan ke katalog.`)};return a.jsxDEV("div",{className:"p-4 md:p-8 max-w-7xl mx-auto space-y-6",children:[a.jsxDEV("div",{className:"bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 border border-emerald-700/40 rounded-2xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden",children:[a.jsxDEV("div",{className:"absolute right-0 top-0 translate-x-10 -translate-y-10 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:272,columnNumber:9},this),a.jsxDEV("div",{className:"flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10",children:[a.jsxDEV("div",{className:"space-y-2",children:[a.jsxDEV("div",{className:"inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-semibold tracking-wide",children:[a.jsxDEV(qt,{className:"w-3.5 h-3.5"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:277,columnNumber:15},this),"INTEGRASI RESMI GOOGLE SHEETS & GOOGLE DRIVE"]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:276,columnNumber:13},this),a.jsxDEV("h1",{className:"text-2xl md:text-3xl font-black tracking-tight text-white",children:"Sinkronisasi Cloud Google Sheets"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:280,columnNumber:13},this),a.jsxDEV("p",{className:"text-slate-300 text-sm md:text-base max-w-2xl leading-relaxed",children:"Ekspor seluruh data toko (stok material, riwayat transaksi, buku piutang, dan kulakan) ke Google Sheets. Anda juga dapat mengimpor pembaruan stok dan harga langsung dari spreadsheet."},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:283,columnNumber:13},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:275,columnNumber:11},this),a.jsxDEV("div",{className:"bg-slate-800/80 backdrop-blur-sm border border-slate-700 rounded-xl p-4 min-w-[280px]",children:g&&d?a.jsxDEV("div",{className:"space-y-3",children:[a.jsxDEV("div",{className:"flex items-center gap-3",children:[d.photoURL?a.jsxDEV("img",{src:d.photoURL,alt:d.displayName||"Google User",className:"w-10 h-10 rounded-full border border-emerald-500/50 shadow",referrerPolicy:"no-referrer"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:294,columnNumber:21},this):a.jsxDEV("div",{className:"w-10 h-10 rounded-full bg-emerald-600 flex items-center justify-center text-white font-bold",children:d.displayName?.[0]||"G"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:301,columnNumber:21},this),a.jsxDEV("div",{className:"overflow-hidden",children:[a.jsxDEV("div",{className:"text-sm font-bold text-white truncate",children:d.displayName||"Akun Google"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:306,columnNumber:21},this),a.jsxDEV("div",{className:"text-xs text-slate-400 truncate",children:d.email},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:309,columnNumber:21},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:305,columnNumber:19},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:292,columnNumber:17},this),a.jsxDEV("div",{className:"flex items-center justify-between pt-2 border-t border-slate-700 text-xs",children:[a.jsxDEV("span",{className:"flex items-center gap-1.5 text-emerald-400 font-medium",children:[a.jsxDEV("span",{className:"w-2 h-2 rounded-full bg-emerald-400 animate-pulse"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:317,columnNumber:21},this),"Terhubung"]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:316,columnNumber:19},this),a.jsxDEV("button",{id:"btn-google-signout",onClick:Nn,className:"text-slate-400 hover:text-rose-400 transition-colors flex items-center gap-1",children:[a.jsxDEV(En,{className:"w-3 h-3"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:325,columnNumber:21},this),"Keluar"]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:320,columnNumber:19},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:315,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:291,columnNumber:15},this):a.jsxDEV("div",{className:"space-y-3",children:[a.jsxDEV("p",{className:"text-xs text-slate-300 leading-tight",children:"Masuk dengan akun Google untuk mengaktifkan sinkronisasi otomatis ke Google Drive & Sheets Anda:"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:332,columnNumber:17},this),a.jsxDEV("button",{id:"btn-google-signin",onClick:bn,disabled:f,className:"w-full bg-white hover:bg-slate-100 text-slate-800 font-medium px-4 py-2.5 rounded-lg border border-slate-300 shadow-sm flex items-center justify-center gap-3 transition-all hover:shadow text-sm active:scale-[0.99] disabled:opacity-50",children:[a.jsxDEV("svg",{className:"w-4 h-4",viewBox:"0 0 24 24",children:[a.jsxDEV("path",{fill:"#4285F4",d:"M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:343,columnNumber:21},this),a.jsxDEV("path",{fill:"#34A853",d:"M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:347,columnNumber:21},this),a.jsxDEV("path",{fill:"#FBBC05",d:"M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:351,columnNumber:21},this),a.jsxDEV("path",{fill:"#EA4335",d:"M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:355,columnNumber:21},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:342,columnNumber:19},this),a.jsxDEV("span",{children:f?"Menghubungkan...":"Masuk dengan Google"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:360,columnNumber:19},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:336,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:331,columnNumber:15},this)},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:289,columnNumber:11},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:274,columnNumber:9},this),_&&a.jsxDEV("div",{role:"alert",id:"google-auth-error-banner",className:`mt-4 p-3 rounded-lg text-xs flex items-center justify-between gap-2 border ${A?"bg-amber-500/20 border-amber-400/40 text-amber-100":"bg-rose-500/20 border-rose-500/40 text-rose-200"}`,children:[a.jsxDEV("div",{className:"flex items-center gap-2",children:[a.jsxDEV(ht,{className:"w-4 h-4 shrink-0"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:378,columnNumber:15},this),a.jsxDEV("span",{children:_},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:379,columnNumber:15},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:377,columnNumber:13},this),a.jsxDEV("button",{type:"button",onClick:()=>T(null),className:"px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[11px] font-bold shrink-0 cursor-pointer",children:"Tutup"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:381,columnNumber:13},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:368,columnNumber:11},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:271,columnNumber:7},this),a.jsxDEV("div",{className:"grid grid-cols-1 lg:grid-cols-12 gap-6",children:[a.jsxDEV("div",{className:"lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6",children:[a.jsxDEV("div",{className:"flex items-center justify-between border-b border-slate-100 pb-4",children:[a.jsxDEV("div",{className:"flex items-center gap-3",children:[a.jsxDEV("div",{className:"w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold",children:a.jsxDEV(In,{className:"w-5 h-5"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:400,columnNumber:17},this)},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:399,columnNumber:15},this),a.jsxDEV("div",{children:[a.jsxDEV("h2",{className:"text-lg font-bold text-slate-900",children:"Ekspor Toko ke Google Sheets"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:403,columnNumber:17},this),a.jsxDEV("p",{className:"text-xs text-slate-500",children:"Kirim seluruh inventaris, transaksi, dan laporan ke Drive"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:404,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:402,columnNumber:15},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:398,columnNumber:13},this),a.jsxDEV("span",{className:"text-xs px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 font-semibold",children:"7 Tab Lembar Kerja"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:407,columnNumber:13},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:397,columnNumber:11},this),a.jsxDEV("div",{className:"space-y-4",children:[a.jsxDEV("label",{className:"text-xs font-bold uppercase tracking-wider text-slate-500 block",children:"Pilihan Spreadsheet Tujuan:"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:414,columnNumber:13},this),a.jsxDEV("div",{className:"grid grid-cols-2 gap-3",children:[a.jsxDEV("button",{id:"btn-mode-new-sheet",type:"button",onClick:()=>ze("new"),className:`p-3 rounded-xl border text-left transition-all ${se==="new"?"border-emerald-500 bg-emerald-50/50 ring-2 ring-emerald-500/20 text-emerald-950 font-semibold":"border-slate-200 hover:border-slate-300 text-slate-600"}`,children:[a.jsxDEV("div",{className:"text-sm",children:"Buat Spreadsheet Baru"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:428,columnNumber:17},this),a.jsxDEV("div",{className:"text-xs text-slate-500 mt-0.5 font-normal",children:"Buat file baru di Google Drive Anda"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:429,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:418,columnNumber:15},this),a.jsxDEV("button",{id:"btn-mode-existing-sheet",type:"button",onClick:()=>ze("existing"),className:`p-3 rounded-xl border text-left transition-all ${se==="existing"?"border-emerald-500 bg-emerald-50/50 ring-2 ring-emerald-500/20 text-emerald-950 font-semibold":"border-slate-200 hover:border-slate-300 text-slate-600"}`,children:[a.jsxDEV("div",{className:"text-sm",children:"Perbarui Sheet Yang Ada"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:442,columnNumber:17},this),a.jsxDEV("div",{className:"text-xs text-slate-500 mt-0.5 font-normal",children:"Timpa tab pada file yang sudah ada"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:443,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:432,columnNumber:15},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:417,columnNumber:13},this),se==="new"?a.jsxDEV("div",{className:"space-y-1.5",children:[a.jsxDEV("label",{className:"text-xs font-semibold text-slate-700",children:"Judul Spreadsheet:"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:450,columnNumber:17},this),a.jsxDEV("input",{id:"input-new-sheet-title",type:"text",value:ke,onChange:h=>lt(h.target.value),className:"w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500",placeholder:"Contoh: TB. ERINA - Database Toko"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:451,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:449,columnNumber:15},this):a.jsxDEV("div",{className:"space-y-3",children:[a.jsxDEV("div",{className:"space-y-1.5",children:[a.jsxDEV("div",{className:"flex items-center justify-between",children:[a.jsxDEV("label",{className:"text-xs font-semibold text-slate-700",children:"Pilih dari Google Drive Anda:"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:465,columnNumber:21},this),a.jsxDEV("button",{type:"button",onClick:ut,disabled:!g||pe,className:"text-xs text-emerald-600 hover:text-emerald-700 flex items-center gap-1",children:[a.jsxDEV(pt,{className:`w-3 h-3 ${pe?"animate-spin":""}`},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:472,columnNumber:23},this),"Segarkan Daftar"]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:466,columnNumber:21},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:464,columnNumber:19},this),a.jsxDEV("select",{id:"select-existing-sheet",value:G,onChange:h=>{K(h.target.value),Be(h.target.value)},disabled:!g||C.length===0,className:"w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white",children:[a.jsxDEV("option",{value:"",children:g?C.length===0?"--- Tidak ada spreadsheet ditemukan ---":"--- Pilih Spreadsheet ---":"--- Hubungkan akun Google terlebih dahulu ---"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:487,columnNumber:21},this),C.map(h=>a.jsxDEV("option",{value:h.id,children:[h.name," (",new Date(h.modifiedTime||"").toLocaleDateString("id-ID"),")"]},h.id,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:495,columnNumber:23},this))]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:477,columnNumber:19},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:463,columnNumber:17},this),a.jsxDEV("div",{className:"space-y-1.5",children:[a.jsxDEV("label",{className:"text-xs font-semibold text-slate-700",children:"Atau Tempel Tautan / ID Spreadsheet:"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:503,columnNumber:19},this),a.jsxDEV("input",{id:"input-custom-sheet-id",type:"text",value:xe,onChange:h=>Be(h.target.value),placeholder:"https://docs.google.com/spreadsheets/d/... atau Spreadsheet ID",className:"w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:504,columnNumber:19},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:502,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:462,columnNumber:15},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:413,columnNumber:11},this),a.jsxDEV("div",{className:"bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2",children:[a.jsxDEV("div",{className:"text-xs font-bold text-slate-700 flex items-center gap-2",children:[a.jsxDEV(_n,{className:"w-4 h-4 text-emerald-600"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:520,columnNumber:15},this),"Struktur Data yang Akan Diformat Rapi:"]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:519,columnNumber:13},this),a.jsxDEV("div",{className:"grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs text-slate-600 pt-1",children:[a.jsxDEV("div",{className:"flex items-center gap-1.5",children:[a.jsxDEV(me,{className:"w-3.5 h-3.5 text-emerald-600 shrink-0"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:525,columnNumber:17},this),a.jsxDEV("span",{children:"Ringkasan Keuangan"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:526,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:524,columnNumber:15},this),a.jsxDEV("div",{className:"flex items-center gap-1.5",children:[a.jsxDEV(me,{className:"w-3.5 h-3.5 text-emerald-600 shrink-0"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:529,columnNumber:17},this),a.jsxDEV("span",{children:["Inventaris (",s.length,")"]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:530,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:528,columnNumber:15},this),a.jsxDEV("div",{className:"flex items-center gap-1.5",children:[a.jsxDEV(me,{className:"w-3.5 h-3.5 text-emerald-600 shrink-0"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:533,columnNumber:17},this),a.jsxDEV("span",{children:["Penjualan (",n.length,")"]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:534,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:532,columnNumber:15},this),a.jsxDEV("div",{className:"flex items-center gap-1.5",children:[a.jsxDEV(me,{className:"w-3.5 h-3.5 text-emerald-600 shrink-0"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:537,columnNumber:17},this),a.jsxDEV("span",{children:["Pelanggan (",t.length,")"]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:538,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:536,columnNumber:15},this),a.jsxDEV("div",{className:"flex items-center gap-1.5",children:[a.jsxDEV(me,{className:"w-3.5 h-3.5 text-emerald-600 shrink-0"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:541,columnNumber:17},this),a.jsxDEV("span",{children:["Pengeluaran (",r.length,")"]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:542,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:540,columnNumber:15},this),a.jsxDEV("div",{className:"flex items-center gap-1.5",children:[a.jsxDEV(me,{className:"w-3.5 h-3.5 text-emerald-600 shrink-0"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:545,columnNumber:17},this),a.jsxDEV("span",{children:["Beli Titip (",i.length,")"]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:546,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:544,columnNumber:15},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:523,columnNumber:13},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:518,columnNumber:11},this),a.jsxDEV("button",{id:"btn-execute-sheets-export",onClick:wn,disabled:!g||Ee,className:"w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold rounded-xl shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all active:scale-[0.99]",children:Ee?a.jsxDEV(a.Fragment,{children:[a.jsxDEV(pt,{className:"w-4 h-4 animate-spin"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:560,columnNumber:17},this),a.jsxDEV("span",{children:"Sedang Memformat & Mengunggah ke Google Sheets..."},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:561,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:559,columnNumber:15},this):a.jsxDEV(a.Fragment,{children:[a.jsxDEV(qt,{className:"w-5 h-5"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:565,columnNumber:17},this),a.jsxDEV("span",{children:"Ekspor Seluruh Database Sekarang"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:566,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:564,columnNumber:15},this)},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:552,columnNumber:11},this),Ie&&a.jsxDEV(Kt.div,{initial:{opacity:0,y:10},animate:{opacity:1,y:0},className:"p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-3",children:[a.jsxDEV("div",{className:"flex items-center gap-2 text-emerald-800 font-bold text-sm",children:[a.jsxDEV(Jt,{className:"w-5 h-5 text-emerald-600 shrink-0"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:579,columnNumber:17},this),a.jsxDEV("span",{children:"Sinkronisasi Google Sheets Berhasil!"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:580,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:578,columnNumber:15},this),a.jsxDEV("p",{className:"text-xs text-emerald-700",children:"Data toko telah selesai ditulis ke spreadsheet Google Drive Anda dengan rapi beserta rumus dan format header."},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:582,columnNumber:15},this),a.jsxDEV("a",{id:"link-open-exported-sheet",href:Ie,target:"_blank",rel:"noopener noreferrer",className:"inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow transition-colors",children:[a.jsxDEV("span",{children:"Buka di Google Sheets"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:592,columnNumber:17},this),a.jsxDEV(Yt,{className:"w-3.5 h-3.5"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:593,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:585,columnNumber:15},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:573,columnNumber:13},this),_e&&a.jsxDEV("div",{className:"p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs flex items-start gap-2",children:[a.jsxDEV(ht,{className:"w-4 h-4 text-rose-600 shrink-0 mt-0.5"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:601,columnNumber:15},this),a.jsxDEV("div",{children:[a.jsxDEV("span",{className:"font-bold",children:"Gagal Ekspor: "},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:603,columnNumber:17},this),_e]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:602,columnNumber:15},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:600,columnNumber:13},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:396,columnNumber:9},this),a.jsxDEV("div",{className:"lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6 flex flex-col justify-between",children:[a.jsxDEV("div",{className:"space-y-6",children:[a.jsxDEV("div",{className:"flex items-center justify-between border-b border-slate-100 pb-4",children:a.jsxDEV("div",{className:"flex items-center gap-3",children:[a.jsxDEV("div",{className:"w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold",children:a.jsxDEV(kn,{className:"w-5 h-5"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:616,columnNumber:19},this)},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:615,columnNumber:17},this),a.jsxDEV("div",{children:[a.jsxDEV("h2",{className:"text-lg font-bold text-slate-900",children:"Impor Stok dari Sheet"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:619,columnNumber:19},this),a.jsxDEV("p",{className:"text-xs text-slate-500",children:"Tarik pembaruan harga & kuantitas"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:620,columnNumber:19},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:618,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:614,columnNumber:15},this)},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:613,columnNumber:13},this),a.jsxDEV("div",{className:"space-y-4",children:[a.jsxDEV("p",{className:"text-xs text-slate-600 leading-relaxed",children:["Anda dapat mengubah harga atau menambah stok di Google Sheets pada tab ",a.jsxDEV("strong",{children:"Inventaris Material"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:627,columnNumber:88},this),", kemudian menarik pembaruannya kembali ke aplikasi kasir ini."]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:626,columnNumber:15},this),a.jsxDEV("div",{className:"space-y-1.5",children:[a.jsxDEV("label",{className:"text-xs font-semibold text-slate-700",children:"Nama Tab Sheet yang Dibaca:"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:631,columnNumber:17},this),a.jsxDEV("input",{id:"input-import-sheet-name",type:"text",value:I,onChange:h=>U(h.target.value),className:"w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono",placeholder:"Inventaris Material"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:632,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:630,columnNumber:15},this),a.jsxDEV("button",{id:"btn-preview-import-sheet",onClick:vn,disabled:!g||Te,className:"w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-semibold rounded-xl text-sm flex items-center justify-center gap-2 transition-all",children:Te?a.jsxDEV(a.Fragment,{children:[a.jsxDEV(pt,{className:"w-4 h-4 animate-spin"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:650,columnNumber:21},this),a.jsxDEV("span",{children:"Membaca Data Sheet..."},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:651,columnNumber:21},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:649,columnNumber:19},this):a.jsxDEV(a.Fragment,{children:[a.jsxDEV(Tn,{className:"w-4 h-4"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:655,columnNumber:21},this),a.jsxDEV("span",{children:"Pratinjau Data Impor"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:656,columnNumber:21},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:654,columnNumber:19},this)},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:642,columnNumber:15},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:625,columnNumber:13},this),Ft&&a.jsxDEV("div",{className:"p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs flex items-start gap-2",children:[a.jsxDEV(ht,{className:"w-4 h-4 text-rose-600 shrink-0 mt-0.5"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:665,columnNumber:17},this),a.jsxDEV("div",{children:Ft},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:666,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:664,columnNumber:15},this),Ht&&a.jsxDEV("div",{className:"p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center gap-2",children:[a.jsxDEV(Jt,{className:"w-4 h-4 text-emerald-600 shrink-0"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:672,columnNumber:17},this),a.jsxDEV("div",{children:Ht},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:673,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:671,columnNumber:15},this),b&&a.jsxDEV("div",{className:"border border-blue-200 bg-blue-50/50 rounded-xl p-4 space-y-3",children:[a.jsxDEV("div",{className:"flex items-center justify-between text-xs",children:[a.jsxDEV("span",{className:"font-bold text-blue-900",children:["Ditemukan ",b.length," Baris Material"]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:681,columnNumber:19},this),a.jsxDEV("span",{className:"text-blue-700",children:[b.filter(h=>h.isValid).length," Valid"]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:684,columnNumber:19},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:680,columnNumber:17},this),a.jsxDEV("div",{className:"max-h-48 overflow-y-auto space-y-1.5 pr-1 text-xs",children:[b.slice(0,8).map((h,S)=>a.jsxDEV("div",{className:"p-2 bg-white rounded-lg border border-slate-200 flex items-center justify-between",children:[a.jsxDEV("div",{className:"truncate mr-2",children:[a.jsxDEV("div",{className:"font-semibold text-slate-800 truncate",children:h.name},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:693,columnNumber:25},this),a.jsxDEV("div",{className:"text-[11px] text-slate-500",children:[h.code," • ",h.category]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:694,columnNumber:25},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:692,columnNumber:23},this),a.jsxDEV("div",{className:"text-right shrink-0",children:[a.jsxDEV("div",{className:"font-bold text-slate-900",children:[h.stock," ",h.unit]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:697,columnNumber:25},this),a.jsxDEV("div",{className:"text-[11px] text-emerald-600",children:Sn(h.sellingPrice)},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:698,columnNumber:25},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:696,columnNumber:23},this)]},S,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:691,columnNumber:21},this)),b.length>8&&a.jsxDEV("div",{className:"text-center text-[11px] text-slate-500 py-1",children:["+ ",b.length-8," material lainnya..."]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:703,columnNumber:21},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:689,columnNumber:17},this),a.jsxDEV("button",{id:"btn-confirm-import-trigger",onClick:()=>ne(!0),className:"w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-xs flex items-center justify-center gap-2 shadow",children:[a.jsxDEV(Dn,{className:"w-3.5 h-3.5"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:714,columnNumber:19},this),a.jsxDEV("span",{children:"Terapkan Pembaruan ke Kasir"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:715,columnNumber:19},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:709,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:679,columnNumber:15},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:612,columnNumber:11},this),a.jsxDEV("div",{className:"pt-4 border-t border-slate-100",children:[a.jsxDEV("div",{className:"text-xs font-semibold text-slate-500 mb-2 flex items-center justify-between",children:[a.jsxDEV("span",{children:"Spreadsheet Anda di Drive:"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:724,columnNumber:15},this),a.jsxDEV("span",{className:"text-[11px] text-slate-400",children:[C.length," Ditemukan"]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:725,columnNumber:15},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:723,columnNumber:13},this),a.jsxDEV("div",{className:"space-y-1 max-h-36 overflow-y-auto pr-1",children:C.slice(0,4).map(h=>a.jsxDEV("div",{className:"flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 text-xs",children:[a.jsxDEV("span",{className:"truncate text-slate-700 mr-2 font-medium",children:h.name},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:730,columnNumber:19},this),a.jsxDEV("a",{href:`https://docs.google.com/spreadsheets/d/${h.id}/edit`,target:"_blank",rel:"noopener noreferrer",className:"text-emerald-600 hover:text-emerald-700 p-1",title:"Buka Spreadsheet",children:a.jsxDEV(Yt,{className:"w-3.5 h-3.5"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:738,columnNumber:21},this)},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:731,columnNumber:19},this)]},h.id,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:729,columnNumber:17},this))},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:727,columnNumber:13},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:722,columnNumber:11},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:611,columnNumber:9},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:393,columnNumber:7},this),a.jsxDEV(xn,{children:V&&a.jsxDEV("div",{className:"fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4",children:a.jsxDEV(Kt.div,{initial:{scale:.95,opacity:0},animate:{scale:1,opacity:1},exit:{scale:.95,opacity:0},className:"bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl border border-slate-200",children:[a.jsxDEV("div",{className:"flex items-center gap-3 text-amber-600",children:[a.jsxDEV("div",{className:"w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center",children:a.jsxDEV(Pn,{className:"w-6 h-6 text-amber-600"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:759,columnNumber:19},this)},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:758,columnNumber:17},this),a.jsxDEV("div",{children:[a.jsxDEV("h3",{className:"font-bold text-slate-900 text-lg",children:"Konfirmasi Impor Data"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:762,columnNumber:19},this),a.jsxDEV("p",{className:"text-xs text-slate-500",children:"Pembaruan stok & harga material lokal"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:763,columnNumber:19},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:761,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:757,columnNumber:15},this),a.jsxDEV("p",{className:"text-xs text-slate-600 leading-relaxed",children:["Anda akan memperbarui katalog material kasir TB. ERINA dengan data dari Google Sheet ",a.jsxDEV("strong",{children:['"',I,'"']},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:768,columnNumber:102},this),". Barang dengan kode atau nama yang cocok akan diperbarui stok, harga beli (HPP), dan harga jualnya."]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:767,columnNumber:15},this),a.jsxDEV("div",{className:"bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800 space-y-1",children:[a.jsxDEV("div",{className:"font-bold flex items-center gap-1.5",children:[a.jsxDEV(An,{className:"w-3.5 h-3.5 text-amber-600"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:774,columnNumber:19},this),"Peringatan Perubahan Data"]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:773,columnNumber:17},this),a.jsxDEV("div",{children:["Jumlah item yang akan diproses: ",a.jsxDEV("strong",{children:[b?.filter(h=>h.isValid).length," item"]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:777,columnNumber:54},this),"."]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:777,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:772,columnNumber:15},this),a.jsxDEV("div",{className:"flex items-center justify-end gap-3 pt-2",children:[a.jsxDEV("button",{id:"btn-cancel-import-modal",onClick:()=>ne(!1),className:"px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-xl text-xs font-semibold text-slate-700",children:"Batal"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:781,columnNumber:17},this),a.jsxDEV("button",{id:"btn-confirm-apply-import-modal",onClick:yn,className:"px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow",children:"Ya, Terapkan ke Kasir"},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:788,columnNumber:17},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:780,columnNumber:15},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:751,columnNumber:13},this)},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:750,columnNumber:11},this)},void 0,!1,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:748,columnNumber:7},this)]},void 0,!0,{fileName:"/app/applet/src/components/GoogleSheetsView.tsx",lineNumber:269,columnNumber:5},this)}export{Bo as default};
