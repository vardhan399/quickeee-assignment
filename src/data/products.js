const u = id => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=640&q=70`
const S = [6,7,8,9,10,11]
const p = (id,brand,name,category,price,mrp,img) => ({ id, brand, name, category, price, mrp, sizes: S, image: u(img) })
export const CATEGORIES = ['All','Running','Casual','Basketball','Lifestyle']
export const products = [
 p(1,'Nike','Air Zoom Pegasus','Running',7495,9995,'photo-1542291026-7eec264c27ff'),
 p(2,'Adidas','Ultraboost Light','Running',11999,17999,'photo-1491553895911-0055eca6402d'),
 p(3,'Puma','RS-X Reinvent','Lifestyle',5499,8999,'photo-1600185365926-3a2ce3cdb9eb'),
 p(4,'Nike','Court Vision Low','Casual',4295,5995,'photo-1595950653106-6c9ebd614d3a'),
 p(5,'New Balance','574 Classic','Lifestyle',6999,8999,'photo-1460353581641-37baddab0fa2'),
 p(6,'Jordan','Retro High OG','Basketball',14995,16995,'photo-1549298916-b41d501d3772'),
 p(7,'Asics','Gel-Kayano 30','Running',12999,16999,'photo-1606107557195-0e29a4b5b4aa'),
 p(8,'Reebok','Club C 85','Casual',3999,7999,'photo-1525966222134-fcfa99b8ae77'),
 p(9,'Converse','Chuck 70 Hi','Casual',4799,5999,'photo-1514989940723-e8e51635b782'),
 p(10,'Adidas','Dame 9 Court','Basketball',8999,11999,'photo-1608231387042-66d1773070a5'),
 p(11,'Puma','Velocity Nitro 3','Running',6499,12999,'photo-1539185441755-769473a23570'),
 p(12,'Vans','Old Skool','Casual',2799,4999,'photo-1551107696-a4b0c5a0d9a2'),
]
export const discountPct = p => Math.round((1 - p.price / p.mrp) * 100)
