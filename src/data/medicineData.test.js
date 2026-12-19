import {test,expect} from 'bun:test';
import {medicineDataBR,medicineDataUSA} from './medicineData';

test('educational guide does not prescribe numeric doses in either language',()=>{
  for(const data of [medicineDataBR,medicineDataUSA]){
    for(const med of [...data.babyMedicines,...data.momMedicines]){
      expect(med.dosage).not.toMatch(/\d/);
      expect(med.dosage).toMatch(/profissional|professional/);
    }
  }
});
test('breastfeeding entries do not promise universal medicine safety',()=>{
  for(const data of [medicineDataBR,medicineDataUSA]){
    for(const med of data.momMedicines) expect(med.safe).toBe(false);
  }
});
test('cold and reflux guidance preserves flat back sleeping',()=>{
  for(const data of [medicineDataBR,medicineDataUSA]){
    const entries=data.commonConditions.filter(c=>['Resfriado','Refluxo','Common Cold','Reflux'].includes(c.condition));
    expect(entries).toHaveLength(2);
    for(const entry of entries) expect(entry.treatment).toMatch(/firme e plana|firm flat/);
  }
});
