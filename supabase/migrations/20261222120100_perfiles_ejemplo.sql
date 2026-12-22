-- =========================================================
-- CANGUR · PERFILES DE EJEMPLO
-- 6 canguros y 4 familias inventadas, con reseñas, para que
-- la búsqueda no salga vacía mientras se prueba la web.
-- No son cuentas: no se puede iniciar sesión con ellos.
-- En la web salen marcados como "Ejemplo".
--
-- Para QUITARLOS cuando haya gente real, ejecuta en el SQL Editor:
--   delete from public.perfiles where es_ejemplo;
--
-- Se puede ejecutar varias veces: no duplica nada.
-- =========================================================

insert into public.perfiles
  (id, rol, nombre, edad, genero, pueblo, descripcion, idiomas, experiencia_anos, vehiculos, zonas, disponibilidad, tarifas, edades_ninos, es_ejemplo, fecha_registro)
values
  ('00000000-0000-4000-a000-000000000001', 'canguro', 'Marta', 24, 'mujer', 'mao', 'Estudio Magisterio Infantil y llevo 6 años cuidando niños. Me encanta hacer manualidades y preparar cenas sanas. Puedo acostarlos y quedarme hasta tarde.', array['castellano', 'catalan', 'ingles']::text[], 6, array['coche']::text[], array['mao', 'es-castell', 'sant-lluis']::text[], array['fines-semana', 'noches', 'verano']::text[], '[{"edadMinima":0,"edadMaxima":2,"precioHora":12},{"edadMinima":3,"edadMaxima":12,"precioHora":10}]'::jsonb, '', true, now() - interval '200 days'),
  ('00000000-0000-4000-a000-000000000002', 'canguro', 'Joan', 21, 'hombre', 'ciutadella', 'Monitor de tiempo libre y entrenador de fútbol infantil. Ideal para niños con mucha energía: parque, deberes y juegos.', array['catalan', 'castellano', 'ingles']::text[], 3, array['moto']::text[], array['ciutadella', 'ferreries']::text[], array['entre-semana', 'tardes']::text[], '[{"edadMinima":4,"edadMaxima":12,"precioHora":9}]'::jsonb, '', true, now() - interval '190 days'),
  ('00000000-0000-4000-a000-000000000003', 'canguro', 'Aina', 31, 'mujer', 'alaior', 'Técnica en Educación Infantil. Tengo experiencia con bebés y con familias de turistas en hoteles. Disponible para urgencias si me avisas con un par de horas.', array['castellano', 'catalan', 'aleman', 'ingles']::text[], 10, array['coche']::text[], array['alaior', 'es-mercadal', 'mao', 'fornells']::text[], array['entre-semana', 'mananas', 'urgencias', 'verano']::text[], '[{"edadMinima":0,"edadMaxima":3,"precioHora":13},{"edadMinima":4,"edadMaxima":14,"precioHora":11}]'::jsonb, '', true, now() - interval '180 days'),
  ('00000000-0000-4000-a000-000000000004', 'canguro', 'Sofía', 19, 'mujer', 'sant-lluis', 'Estudiante de bachillerato, hermana mayor de tres. Cuido niños los fines de semana y en verano. Hablo francés porque mi madre es de Lyon.', array['castellano', 'ingles', 'frances']::text[], 2, array[]::text[], array['sant-lluis', 'es-castell']::text[], array['fines-semana', 'noches', 'verano']::text[], '[{"edadMinima":2,"edadMaxima":10,"precioHora":9}]'::jsonb, '', true, now() - interval '170 days'),
  ('00000000-0000-4000-a000-000000000005', 'canguro', 'Carla', 27, 'mujer', 'es-migjorn-gran', 'Enfermera pediátrica. Tranquilidad total si tu peque es pequeñito o necesita alguna medicación. Me muevo por todo el centro y oeste de la isla.', array['castellano', 'catalan', 'italiano']::text[], 7, array['coche', 'moto']::text[], array['es-migjorn-gran', 'ferreries', 'es-mercadal', 'ciutadella']::text[], array['fines-semana', 'tardes', 'noches']::text[], '[{"edadMinima":0,"edadMaxima":1,"precioHora":14},{"edadMinima":2,"edadMaxima":12,"precioHora":11}]'::jsonb, '', true, now() - interval '160 days'),
  ('00000000-0000-4000-a000-000000000006', 'canguro', 'Lucía', 45, 'mujer', 'ferreries', 'Madre de dos (ya mayores) y con 20 años cuidando niños de otras familias. Recojo del cole, preparo meriendas y ayudo con los deberes.', array['castellano', 'catalan']::text[], 20, array['coche']::text[], array['ferreries', 'ciutadella', 'es-mercadal']::text[], array['entre-semana', 'mananas', 'tardes']::text[], '[{"edadMinima":0,"edadMaxima":3,"precioHora":12},{"edadMinima":4,"edadMaxima":12,"precioHora":10}]'::jsonb, '', true, now() - interval '150 days'),
  ('00000000-0000-4000-a000-000000000007', 'cliente', 'Elena', null, null, 'mao', '', array[]::text[], null, array[]::text[], array[]::text[], array[]::text[], '[]'::jsonb, '2 y 5 años', true, now() - interval '150 days'),
  ('00000000-0000-4000-a000-000000000008', 'cliente', 'Tomeu', null, null, 'ciutadella', '', array[]::text[], null, array[]::text[], array[]::text[], array[]::text[], '[]'::jsonb, '7 años', true, now() - interval '150 days'),
  ('00000000-0000-4000-a000-000000000009', 'cliente', 'Sarah', null, null, 'es-mercadal', '', array[]::text[], null, array[]::text[], array[]::text[], array[]::text[], '[]'::jsonb, '1 año', true, now() - interval '150 days'),
  ('00000000-0000-4000-a000-000000000010', 'cliente', 'Família Pons', null, null, 'alaior', '', array[]::text[], null, array[]::text[], array[]::text[], array[]::text[], '[]'::jsonb, '4, 6 y 9 años', true, now() - interval '150 days')
on conflict (id) do nothing;

insert into public.resenas (canguro_id, autor_id, puntuacion, texto, fecha)
values
  ('00000000-0000-4000-a000-000000000001', '00000000-0000-4000-a000-000000000007', 5, 'Muy simpática y muy buena persona. Les preparó la cena, los bañó y los dejó dormidos. ¡La recomiendo muchísimo!', now() - interval '12 days'),
  ('00000000-0000-4000-a000-000000000001', '00000000-0000-4000-a000-000000000010', 5, 'Puntual y muy cariñosa. Los niños preguntan cuándo vuelve.', now() - interval '40 days'),
  ('00000000-0000-4000-a000-000000000001', '00000000-0000-4000-a000-000000000009', 4, 'Very nice and reliable. Great English!', now() - interval '75 days'),
  ('00000000-0000-4000-a000-000000000002', '00000000-0000-4000-a000-000000000008', 5, 'Mi hijo lo adora. Hicieron los deberes y luego al parque.', now() - interval '8 days'),
  ('00000000-0000-4000-a000-000000000002', '00000000-0000-4000-a000-000000000007', 3, 'Bien con los niños, pero llegó 20 minutos tarde.', now() - interval '50 days'),
  ('00000000-0000-4000-a000-000000000003', '00000000-0000-4000-a000-000000000009', 5, 'Amazing with our baby. She speaks German too, which our family loved.', now() - interval '5 days'),
  ('00000000-0000-4000-a000-000000000003', '00000000-0000-4000-a000-000000000010', 5, 'Nos salvó una noche de urgencia. Profesional y de total confianza.', now() - interval '30 days'),
  ('00000000-0000-4000-a000-000000000003', '00000000-0000-4000-a000-000000000007', 4, 'Muy bien, aunque es un poco más cara que otras.', now() - interval '90 days'),
  ('00000000-0000-4000-a000-000000000004', '00000000-0000-4000-a000-000000000007', 4, 'Joven pero muy responsable. Jugó todo el rato con ellos.', now() - interval '20 days'),
  ('00000000-0000-4000-a000-000000000005', '00000000-0000-4000-a000-000000000009', 5, 'Como es enfermera, nos quedamos súper tranquilos con el bebé.', now() - interval '15 days'),
  ('00000000-0000-4000-a000-000000000005', '00000000-0000-4000-a000-000000000008', 5, 'Encantadora. Repetiremos seguro.', now() - interval '60 days'),
  ('00000000-0000-4000-a000-000000000006', '00000000-0000-4000-a000-000000000008', 2, 'No les dio la merienda que le dejamos preparada y los niños se quejaron. No sé si repetiría.', now() - interval '25 days'),
  ('00000000-0000-4000-a000-000000000006', '00000000-0000-4000-a000-000000000010', 4, 'Mucha experiencia, muy seria. Recoge a los niños del cole siempre a su hora.', now() - interval '100 days')
on conflict (canguro_id, autor_id) do nothing;
