import test from 'node:test';import assert from 'node:assert/strict';import {payrollEstimate,payrollSummary,payrollDates} from '../palestina-payroll.js';
const tariff={jornada:900,horas:9,sabado:300,domingo:400};
test('sueldos calcula jornada, media jornada, horas, guardias y ausencia',()=>{
 for(const [type,hours,amount]of [['completa',0,900],['media',0,450],['horas',2,200],['sabado',0,300],['domingo',0,400],['ausente',0,0]])assert.equal(payrollEstimate(tariff,type,hours).amount,amount);
 assert.equal(payrollEstimate({...tariff,sabado:null},'sabado',0).amount,300);
 assert.equal(payrollEstimate({...tariff,domingo:null},'domingo',0).amount,400);
 assert.equal(payrollEstimate({jornada:1000,horas:9},'horas',1).amount,112);
});
test('sueldos arrastra saldo, cuenta presencias y ausencias, resta pagos y excluye anulados',()=>{
 const employees=[{id:'a',saldo_anterior:100},{id:'b',saldo_anterior:0}],records=[{empleado_id:'a',clase:'asistencia',tipo:'media',importe:450},{empleado_id:'a',clase:'asistencia',tipo:'ausente',importe:0},{empleado_id:'a',clase:'pago',importe:200},{empleado_id:'a',clase:'ajuste',importe:-50},{empleado_id:'a',clase:'pago',importe:999,anulado_at:'2026-01-01'},{empleado_id:'b',clase:'pago',importe:500}];
 const [a,b]=payrollSummary(employees,records);assert.equal(a.balance,300);assert.equal(a.days,1);assert.equal(a.absences,1);assert.equal(a.accrued,450);assert.equal(b.balance,-500);
});
test('grilla respeta meses cortos y años bisiestos',()=>{
 assert.equal(payrollDates('2026-02').length,28);assert.equal(payrollDates('2028-02').length,29);assert.equal(payrollDates('2026-11').at(-1),'2026-11-30');
});

test('sueldo mensual se suma una sola vez y no cuenta como día trabajado',()=>{
 const t={jornada:1200,horas:1,modalidad:'mensual'};
 assert.deepEqual(payrollEstimate(t,'mensual',0),{hours:0,amount:1200});
 const [e]=payrollSummary([{id:'n',saldo_anterior:0}],[{empleado_id:'n',clase:'asistencia',tipo:'mensual',importe:1200},{empleado_id:'n',clase:'pago',importe:300},{empleado_id:'n',clase:'pago',importe:400}]);
 assert.equal(e.accrued,1200);assert.equal(e.days,0);assert.equal(e.balance,500);
});

test('producción calcula unidades por valor unitario con centavos',async()=>{
 const {payrollProductionAmount:amount}=await import('../palestina-payroll.js');
 assert.equal(amount(5,100),500);assert.equal(amount(1.5,30),45);assert.equal(amount(.333,30),9.99);
});
test('producción se suma a jornadas y pagos sin contarse como horas ni días de asistencia',()=>{
 const [e]=payrollSummary([{id:'a',saldo_anterior:0}],[{empleado_id:'a',clase:'asistencia',tipo:'completa',importe:900},{empleado_id:'a',clase:'produccion',tipo:'produccion',unidades:5,valor_unidad:100,importe:500},{empleado_id:'a',clase:'produccion',tipo:'produccion',unidades:2,valor_unidad:25,importe:50},{empleado_id:'a',clase:'pago',importe:200}]);
 assert.equal(e.accrued,1450);assert.equal(e.balance,1250);assert.equal(e.days,1);
});

test('Por horas sube al peso entero incluso si la fracción es menor que un centavo',()=>{
 assert.equal(payrollEstimate({jornada:2800000,horas:9},'horas',1).amount,311112);
 assert.equal(payrollEstimate({jornada:0.01,horas:8},'horas',1).amount,1);
 assert.equal(payrollEstimate({jornada:800,horas:8},'horas',2).amount,200);
});
