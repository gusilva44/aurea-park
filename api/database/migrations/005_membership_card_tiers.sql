UPDATE plans
SET code = 'jovem', name = 'Aurea Jovem', description = 'Plano para jovens aproveitarem o parque.', price = 49.90
WHERE code = 'free' AND NOT EXISTS (SELECT 1 FROM (SELECT id FROM plans WHERE code = 'jovem') AS existing_jovem);

INSERT INTO plans (code, name, description, price, active)
SELECT 'jovem', 'Aurea Jovem', 'Plano para jovens aproveitarem o parque.', 49.90, TRUE
WHERE NOT EXISTS (SELECT 1 FROM plans WHERE code = 'jovem');

UPDATE memberships
SET plan_id = (SELECT id FROM (SELECT id FROM plans WHERE code = 'jovem') AS jovem_plan)
WHERE plan_id = (SELECT id FROM (SELECT id FROM plans WHERE code = 'free') AS free_plan)
  AND EXISTS (SELECT 1 FROM plans WHERE code = 'free');

UPDATE plans SET active = FALSE WHERE code = 'free';

INSERT INTO plans (code, name, description, price, active)
SELECT 'premium-individual', 'Aurea Premium Individual', 'Experiência premium individual no parque.', 129.90, TRUE
WHERE NOT EXISTS (SELECT 1 FROM plans WHERE code = 'premium-individual');

INSERT INTO plans (code, name, description, price, active)
SELECT 'premium-familia', 'Aurea Premium Família', 'Experiência premium para toda a família.', 219.90, TRUE
WHERE NOT EXISTS (SELECT 1 FROM plans WHERE code = 'premium-familia');
