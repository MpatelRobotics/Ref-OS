import {fileURLToPath} from 'node:url';
export default {output:'export',basePath:'/ref',trailingSlash:true,images:{unoptimized:true},reactStrictMode:true,outputFileTracingRoot:fileURLToPath(new URL('.',import.meta.url))};
