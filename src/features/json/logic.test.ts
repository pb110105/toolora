import {describe,it,expect} from 'vitest';
import {processJson,JSON_LIMIT} from './logic';
describe('JSON engine',()=>{
 it('formats nested arrays and objects',()=>expect(processJson(' {"a":[1, {"b":true}], "c": {} } ',2)).toEqual({ok:true,value:'{\n  "a": [\n    1,\n    {\n      "b": true\n    }\n  ],\n  "c": {}\n}'}));
 it('minifies',()=>expect(processJson(' { "a" : [ 1, 2 ] } ',0)).toEqual({ok:true,value:'{"a":[1,2]}'}));
 it('preserves literal tokens',()=>expect(processJson('{"x":90071992547409931234,"x":1e+99,"t":" a \\" b "}',0)).toEqual({ok:true,value:'{"x":90071992547409931234,"x":1e+99,"t":" a \\" b "}'}));
 it('rejects invalid, empty and oversized',()=>{expect(processJson('{',2)).toEqual({ok:false,code:'INVALID'});expect(processJson(' ',2)).toEqual({ok:false,code:'EMPTY'});expect(processJson('x'.repeat(JSON_LIMIT+1),2)).toEqual({ok:false,code:'LIMIT'});});
 it('supports top-level values',()=>expect(processJson(' 123.0 ',4)).toEqual({ok:true,value:'123.0'}));
 it('bounds depth',()=>expect(processJson('['.repeat(129)+'0'+']'.repeat(129),2)).toEqual({ok:false,code:'LIMIT'}));
});
