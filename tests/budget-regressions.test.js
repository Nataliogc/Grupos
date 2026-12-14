// Protege funciones del presupuesto que ya funcionan, para que no se pierdan en futuras actualizaciones.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'Presupuestos.jsx'), 'utf8');
const built = fs.readFileSync(path.join(__dirname, '..', 'js', 'Presupuestos.js'), 'utf8');

test('Imprimir PDF pone "Reserva - Nombre del grupo - Hotel(es)" como nombre del archivo', () => {
    assert.match(src, /document\.title = \[reserva, grupo \|\| \(reserva \? '' : 'Propuesta'\), docHotels\]\.filter\(Boolean\)\.join\(' - '\)/);
    assert.match(src, /\[hotelName, getAlternateHotel\(hotelName\)\]/);
    assert.ok(src.indexOf('document.title = [reserva') < src.indexOf('window.print();'), 'el título se pone antes de imprimir');
    assert.match(src, /setTimeout\(\(\) => \{ document\.title = originalTitle; \}/);
});

test('Las noches conservan "Sin disponibilidad" y el modo de tarifa al guardar', () => {
    assert.match(src, /Conservar los datos propios de la noche/);
    assert.match(src, /if \(val === null \|\| typeof val !== 'object'\) newDayConf\[key\] = val;/);
});

test('Las noches sin disponibilidad no se cobran ni van a la rooming', () => {
    const total = src.slice(src.indexOf('const calculateTotal'), src.indexOf('const parsePaymentPlan'));
    assert.match(total, /if \(groupData\.dailyConfig\?\.\[date\]\?\.unavailable\) return;/);
    const rooming = src.slice(src.indexOf('const buildRoomingList'), src.indexOf('const normalizeGroupData'));
    assert.match(rooming, /if \(group\.dailyConfig\?\.\[date\]\?\.unavailable\) return;/);
});

test('Observaciones para el cliente salen en el presupuesto', () => {
    assert.match(src, /Observaciones_Cliente/);
    assert.match(src, /quote-client-notes/);
});

test('El JS compilado está al día con el código fuente', () => {
    ['Conservar los datos propios de la noche', 'quote-client-notes', 'refreshBudgetPvp', 'clientSegmentNote']
        .forEach(text => assert.ok(built.includes(text), `falta en js/Presupuestos.js: ${text}`));
});

test('Imprimir PDF copia el nombre del archivo para pegarlo en impresoras PDF de Windows', () => {
    assert.match(src, /navigator\.clipboard\.writeText\(fileName\)/);
    assert.ok(src.indexOf('navigator.clipboard.writeText(fileName)') < src.indexOf('window.print();'));
});
