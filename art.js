let sprites
export function mount(images){sprites=images}
export const url=name=>sprites.get(name)?.src||'art/'+name+'.webp'
