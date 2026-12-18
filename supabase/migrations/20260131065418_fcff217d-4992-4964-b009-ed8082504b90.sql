-- Drop the old constraint that's missing 'trust'
ALTER TABLE skill_scores DROP CONSTRAINT IF EXISTS skill_scores_category_check;

-- Add the new constraint with 'trust' included
ALTER TABLE skill_scores ADD CONSTRAINT skill_scores_category_check 
  CHECK (category = ANY (ARRAY['mentality', 'focus', 'reflex', 'strength', 'control', 'trust']));