insert into cine.movies (slug, title, genre, synopsis, director, duration_minutes, year, poster_path)
values
  ('ultimo-faro', 'El último faro', 'Drama',
   'Después de años lejos de casa, Ada vuelve a la costa para despedirse del faro donde creció. Una tormenta obliga a los vecinos a encenderlo por última vez y a ella a decidir qué quiere conservar de aquel lugar.',
   'Inés Salvatierra', 98, 2025, '/posters/ultimo-faro.webp'),
  ('la-ciudad-sumergida', 'La ciudad sumergida', 'Misterio',
   'Al vaciarse un embalse, una fotógrafa encuentra los restos del pueblo de su madre. En una casa intacta descubre una serie de negativos que nadie recuerda haber tomado.',
   'Mateo Arce', 106, 2025, '/posters/la-ciudad-sumergida.webp'),
  ('domingo-de-lluvia', 'Domingo de lluvia', 'Comedia',
   'Tres hermanas tienen un solo domingo para vender el viejo auto de su padre. Una tormenta, un perro ajeno y una compradora que llega demasiado pronto cambian sus planes.',
   'Paula Ríos', 89, 2024, '/posters/domingo-de-lluvia.webp'),
  ('la-linea-roja', 'La línea roja', 'Suspenso',
   'En la última vuelta del teleférico, un técnico recibe por radio una advertencia que debía oír horas antes. Mientras las cabinas avanzan, intenta descubrir de cuál de ellas viene la llamada.',
   'Diego Rocha', 101, 2026, '/posters/la-linea-roja.webp'),
  ('ecos-del-altiplano', 'Ecos del altiplano', 'Documental',
   'Una ingeniera de sonido registra el viento, las fiestas y las conversaciones de quienes viven cerca del salar. Las voces de tres generaciones cuentan cómo está cambiando el paisaje.',
   'Lucía Quispe', 84, 2025, '/posters/ecos-del-altiplano.webp'),
  ('las-horas-quietas', 'Las horas quietas', 'Romance',
   'Una librera y un chofer nocturno comienzan a dejarse notas entre las páginas de un libro prestado. Cuando la librería anuncia su cierre, tienen una semana para encontrarse.',
   'Vera Molina', 93, 2024, '/posters/las-horas-quietas.webp')
on conflict (slug) do nothing;

with schedule(movie_slug, showing, days_after_first, local_time, capacity) as (
  values
    ('ultimo-faro', 1, 0, time '19:30', 24),
    ('la-ciudad-sumergida', 1, 1, time '17:00', 20),
    ('domingo-de-lluvia', 1, 1, time '20:00', 24),
    ('la-linea-roja', 1, 7, time '19:30', 18),
    ('ecos-del-altiplano', 1, 8, time '17:00', 22),
    ('las-horas-quietas', 1, 8, time '20:00', 24),
    ('domingo-de-lluvia', 2, 14, time '19:30', 24),
    ('ultimo-faro', 2, 15, time '17:00', 20),
    ('la-linea-roja', 2, 15, time '20:00', 18),
    ('la-ciudad-sumergida', 2, 21, time '19:30', 20),
    ('las-horas-quietas', 2, 22, time '17:00', 24),
    ('ecos-del-altiplano', 2, 22, time '20:00', 22)
),
opening as (
  select date_trunc('week', now() at time zone 'America/La_Paz')::date + 12 as first_saturday
)
insert into cine.screenings (slug, movie_id, starts_at, capacity)
select schedule.movie_slug || '-' || schedule.showing, movies.id,
  (opening.first_saturday + schedule.days_after_first + schedule.local_time) at time zone 'America/La_Paz',
  schedule.capacity
from schedule
cross join opening
join cine.movies movies on movies.slug = schedule.movie_slug
on conflict (slug) do nothing;
