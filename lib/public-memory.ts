import type { memories } from "../db/schema.js";
import { isVideoType, validateMediaFrame, DEFAULT_MEDIA_FRAME } from "./content.js";

type Row = typeof memories.$inferSelect;
export const DESIGN_PREFIX = "postcard-design:";
export const validDesign = (v: unknown) => typeof v === "string" && ["classic","scalloped","airmail"].includes(v) ? v : "classic";
export const validStamp = (v: unknown) => typeof v === "string" && ["peach","celestial","pets","elmo","skylar","christmas","birthday","pride","adventure"].includes(v) ? v : "peach";
export const validStripeColor=(v:unknown):v is string=>typeof v==="string"&&/^#[0-9a-f]{6}$/i.test(v);
const stripeColor=(v:unknown,fallback:string)=>validStripeColor(v)?v.toLowerCase():fallback;
const frameOrDefault = (v:unknown)=>{try{return validateMediaFrame(v)}catch{return {...DEFAULT_MEDIA_FRAME}}};
export const appearance = (value: any) => ({mediaFrame:frameOrDefault(value?.mediaFrame),design:validDesign(typeof value==="string"?value:value?.design),stamp:validStamp(value?.stamp),greeting:typeof value?.greeting==="string"?value.greeting:"",localPostmark:value?.localPostmark===true,stripeA:stripeColor(value?.stripeA,"#a9444b"),stripeB:stripeColor(value?.stripeB,"#365b79")});
export const publicMemory = (m: Row, value: unknown = null) => ({
  ...appearance(value),
  id: m.id,
  src: `/api/site-content/memory-image/${encodeURIComponent(m.id)}?v=${encodeURIComponent(m.imageKey.slice(0, 8))}`,
  width: m.imageWidth, height: m.imageHeight,
  ...(isVideoType(m.imageType) ? { videoSrc: `/api/site-content/memory-video/${encodeURIComponent(m.id)}?v=${encodeURIComponent(m.imageKey.slice(0, 8))}`, videoType: m.imageType } : {}),
  caption: m.caption, location: m.location, memoryDate: m.memoryDate,
});

