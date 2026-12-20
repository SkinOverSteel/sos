import { decode, type DecodeRequest } from "./hex-geometry";

self.onmessage = ({ data }: MessageEvent<DecodeRequest>) => {
  self.postMessage(decode(data));
};
