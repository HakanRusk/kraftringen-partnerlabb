import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';

// Minimal adapter för att köra samma SQL lokalt och i D1.
export function openLocal(filename=':memory:') {
  const db=new DatabaseSync(filename);
  db.exec(readFileSync(new URL('../runtime/server/market.sql',import.meta.url),'utf8'));
  return {
    close:()=>db.close(),
    prepare(sql) {
      const statement=db.prepare(sql);
      let args=[];
      return {
        bind(...values) { args=values; return this; },
        run:()=>({meta:statement.run(...args)}),
        first:()=>statement.get(...args),
        all:()=>({results:statement.all(...args)})
      };
    }
  };
}
