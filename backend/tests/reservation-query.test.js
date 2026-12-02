const test = require('node:test');
const assert = require('node:assert/strict');
const reservationRepository = require('../src/repositories/reservation.repository');
const reservationQueryService = require('../src/services/reservation.query.service');

const magasinDuManager = '64f000000000000000000001';
const autreMagasin = '64f000000000000000000002';
const manager = { _id: '64f000000000000000000003', role: 'GESTIONNAIRE', magasin: magasinDuManager };

test('manager lists reservations from their store only', async (t) => {
  const oldFindPage = reservationRepository.findPage;
  const oldCount = reservationRepository.count;
  let foundWith;

  t.after(() => {
    reservationRepository.findPage = oldFindPage;
    reservationRepository.count = oldCount;
  });

  reservationRepository.findPage = async (filters) => {
    foundWith = filters;
    return [];
  };
  reservationRepository.count = async () => 0;

  await reservationQueryService.lister(manager);

  assert.deepEqual(foundWith, { magasin: magasinDuManager });
});

test('manager cannot request reservations from another store', async () => {
  await assert.rejects(
    reservationQueryService.lister(manager, { magasin: autreMagasin }),
    (error) => error.statusCode === 403,
  );
});
