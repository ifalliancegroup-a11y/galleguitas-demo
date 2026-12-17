// Ejemplo reproducible con los módulos de cuentas y liquidaciones.
import { consultarSaldo } from '../src/accounts/balance.ts';
import { calcularLiquidacion } from '../src/settlements/settlement.ts';
import assert from 'node:assert/strict';

const invoice = { id: 'F-001', tipo: 'factura', empresaId: 'demo', lado: 'cliente',
  fechaEfectiva: '2026-04-25', importeCentavos: 180_000_00, estado: 'confirmado' };
const query = { empresaId: 'demo', lado: 'cliente', apertura: { fecha: '2026-04-01', saldoCentavos: 0 },
  fechaCorte: '2026-04-30', movimientosCompletos: true };
const copies = [invoice, {...invoice}, {...invoice}];
const result = consultarSaldo(query, copies);
assert.equal(result.saldoAlCorteCentavos, 180_000_00);
console.log('Tres referencias a la factura F-001. Saldo en pesos:', result.saldoAlCorteCentavos / 100);

const period = '2026-04';
const trips = ['A', 'B', 'C'].map(viajeId => ({
  viajeId, choferId: 'demo', periodoLiquidacion: period, realizado: true,
  baseFleteCentavos: 60_000_00, porcentaje: 10, importeGanadoCentavos: 6_000_00
}));
const advance = {pagoId: 'P1', choferId: 'demo', periodoLiquidacion: period,
  fechaPago: '2026-04-14', tipo: 'adelanto', importeCentavos: 3_000_00};
const settlement = calcularLiquidacion('demo', period, {viajes: trips, gastos: [], pagos: [advance]});
const net = settlement.netoDelPeriodoSobreImportesConocidosCentavos;
assert.equal(net, 15_000_00);
console.log('Tres importes de $6.000 y un adelanto de $3.000. Neto en pesos:', net / 100);

// Vista guiada. Generar los cuatro estados con los cálculos probados.
import { readFileSync, writeFileSync } from "node:fs";
const money = value => '$ ' + (value / 100).toLocaleString('es-AR');
const paid = { ...invoice, id: 'C-001', tipo: 'cobro', importeCentavos: 50000_00 };
const steps = [
  ['Una factura compartida','Los viajes A, B y C pertenecen a la misma factura. Su identificador permite reconocer las tres referencias y sumar el importe una sola vez.','Registrar cobro de $50.000'],
  ['Dos cuentas distintas','El cobro parcial reduce la deuda del cliente. El importe ganado por el chofer se calcula por separado.','Aplicar adelanto de $3.000'],
  ['Adelanto descontado','Los tres viajes suman $18.000 para el chofer. Al descontar el adelanto, quedan $15.000 por liquidar.','Simular un viaje sin importe'],
  ['Un cálculo pendiente','El viaje C aún no tiene importe. El neto solo contempla A y B menos el adelanto. Queda pendiente cerrar la liquidación.','Reiniciar']
].map(([title,note,action],i)=>{
  const balance = consultarSaldo(query,i ? [...copies,paid] : copies);
  const values = calcularLiquidacion('demo', period,{
    viajes: trips.map((t,j)=>i===3 && j===2 ? {...t, importeGanadoCentavos:null} : t),
    pagos:i>=2?[advance]:[],gastos:[]
  });
  const amount=values.netoDelPeriodoSobreImportesConocidosCentavos;
  assert.equal(amount,[1800000,1800000,1500000,900000][i]);
  assert.equal(balance.saldoAlCorteCentavos,i?13000000:18000000);
  return {title,note,action,cards:[['Saldo del cliente',money(balance.saldoAlCorteCentavos)],['Factura F-001','3 viajes'],[i===3?'Neto parcial':'Neto del chofer',money(amount)]],
    rows:[...values.viajes.map(t=>['Viaje '+t.viajeId,t.importeGanadoCentavos===null?'Pendiente':money(t.importeGanadoCentavos)]),['Adelantos',money(values.adelantosYPagosCentavos)]]};
});
if (process.argv.includes('--build')) {
  const template=readFileSync(new URL('../plantilla.html',import.meta.url),'utf8');
  writeFileSync(new URL('../index.html',import.meta.url), template.replace('PAYLOAD',()=>JSON.stringify(steps)));
}
