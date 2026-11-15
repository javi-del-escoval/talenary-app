import React, { useState } from 'react';
import BookRow from '../components/BookRow';

const SAMPLE_ITEMS = [
  { id: 1, title: 'Stranger Things', level: 'A1', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcToDwb4jtLdYX4RQqi-WVv149NFMdyCMBcWAZ82XILCLA&s=10' , progress:15},
  { id: 2, title: 'Dark', level: 'A2', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcToDwb4jtLdYX4RQqi-WVv149NFMdyCMBcWAZ82XILCLA&s=10' , progress:15},
  { id: 3, title: 'The Witcher', level: 'Int', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcToDwb4jtLdYX4RQqi-WVv149NFMdyCMBcWAZ82XILCLA&s=10' , progress:15},
  { id: 4, title: 'Cyberpunk: Edgerunners', level: 'Str', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcToDwb4jtLdYX4RQqi-WVv149NFMdyCMBcWAZ82XILCLA&s=10' , progress:15},
  { id: 5, title: 'Black Mirror', level: 'Begn', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcToDwb4jtLdYX4RQqi-WVv149NFMdyCMBcWAZ82XILCLA&s=10' , progress:15},
  { id: 6, title: 'Severance', level: 'Elem', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcToDwb4jtLdYX4RQqi-WVv149NFMdyCMBcWAZ82XILCLA&s=10' , progress:15},
  { id: 7, title: 'Stranger Things', level: 'A1', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcToDwb4jtLdYX4RQqi-WVv149NFMdyCMBcWAZ82XILCLA&s=10' , progress:15},
  { id: 8, title: 'Dark', level: 'A2', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcToDwb4jtLdYX4RQqi-WVv149NFMdyCMBcWAZ82XILCLA&s=10' , progress:15},
  { id: 9, title: 'The Witcher', level: 'Int', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcToDwb4jtLdYX4RQqi-WVv149NFMdyCMBcWAZ82XILCLA&s=10' , progress:15},
  { id: 10, title: 'Cyberpunk: Edgerunners', level: 'Str', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcToDwb4jtLdYX4RQqi-WVv149NFMdyCMBcWAZ82XILCLA&s=10' , progress:15},
  { id: 11, title: 'Black Mirror', level: 'Begn', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcToDwb4jtLdYX4RQqi-WVv149NFMdyCMBcWAZ82XILCLA&s=10' , progress:15},
  { id: 12, title: 'Severance', level: 'Elem', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcToDwb4jtLdYX4RQqi-WVv149NFMdyCMBcWAZ82XILCLA&s=10' , progress:15},
];

function Explorer() {
  return (
	<>
      <BookRow
        title="Continua Leyendo"
        items={SAMPLE_ITEMS}
      />
      <BookRow
        title="Recomendaciones Para Ti"
        items={SAMPLE_ITEMS}
      />
      <BookRow
        title="Fantasia"
        items={SAMPLE_ITEMS}
      />
	</>
  )
}

export default Explorer