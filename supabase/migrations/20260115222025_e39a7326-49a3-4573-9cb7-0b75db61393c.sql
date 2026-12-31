-- Make the resources bucket public to allow file viewing
UPDATE storage.buckets 
SET public = true 
WHERE id = 'resources';