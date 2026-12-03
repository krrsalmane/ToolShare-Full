const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const materielService = require('../src/services/materiel.service');
const magasinRepository = require('../src/repositories/magasin.repository');
const Materiel = require('../src/models/materiel.model');

test('manager with ObjectId store can create materiel in their store', async (t) => {
  const storeId = new mongoose.Types.ObjectId();
  const oldFindById = magasinRepository.findById;
  const oldCreate = Materiel.create;
  let createdWith;

  t.after(() => {
    magasinRepository.findById = oldFindById;
    Materiel.create = oldCreate;
  });

  magasinRepository.findById = async (id) => ({ _id: id, actif: true });
  Materiel.create = async (data) => {
    createdWith = data;
    return { _id: new mongoose.Types.ObjectId(), ...data };
  };

  const result = await materielService.create(
    { _id: new mongoose.Types.ObjectId(), role: 'GESTIONNAIRE', magasin: storeId },
    { reference: 'OUT-10', nom: 'Ponceuse', description: 'Ponceuse orbitale' }
  );

  assert.equal(result.reference, 'OUT-10');
  assert.equal(createdWith.magasin, String(storeId));
});

test('manager without assigned store cannot create materiel', async () => {
  await assert.rejects(
    materielService.create(
      { _id: new mongoose.Types.ObjectId(), role: 'GESTIONNAIRE', magasin: null },
      { reference: 'OUT-11', nom: 'Scie' }
    ),
    (error) => error.statusCode === 400
  );
});
