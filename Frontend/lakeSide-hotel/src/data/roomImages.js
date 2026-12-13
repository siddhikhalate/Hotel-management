export const FALLBACK_PLACEHOLDER_IMAGE = "/images/fallback/room-placeholder.jpg"

const createImageEntry = (
	localPath,
	alt,
	onlineUrl = "",
	photographer = "Pending verified URL",
	sourceUrl = "https://unsplash.com/?utm_source=lakeside_hotel&utm_medium=referral",
	photoPageUrl = ""
) => ({
	onlineUrl,
	localPath,
	fallbackPath: FALLBACK_PLACEHOLDER_IMAGE,
	alt,
	credit: {
		photographer,
		source: "Unsplash",
		sourceUrl,
		photoPageUrl
	}
})

export const HOTEL_HERO_IMAGE = {
	id: "hero",
	onlineUrl: "https://images.unsplash.com/photo-1623254762073-0cf6570136f2?auto=format&fit=crop&w=1200&q=80",
	localPath: "/images/hotel/hero.jpg",
	fallbackPath: FALLBACK_PLACEHOLDER_IMAGE,
	alt: "an aerial view of a resort with a lake in the foreground",
	credit: {
		photographer: "Alex Sanislav",
		source: "Unsplash",
		sourceUrl: "https://unsplash.com/@alexsanislav?utm_source=lakeside_hotel&utm_medium=referral",
		photoPageUrl: "https://unsplash.com/photos/an-aerial-view-of-a-resort-with-a-lake-in-the-foreground-h7ciC9M1q3U"
	}
}

export const HOTEL_GALLERY_IMAGES = [
	{
		id: "gallery-1",
		onlineUrl: "https://images.unsplash.com/photo-1586611292717-f828b167408c?auto=format&fit=crop&w=1200&q=80",
		localPath: "/images/hotel/gallery-1.jpg",
		fallbackPath: FALLBACK_PLACEHOLDER_IMAGE,
		alt: "brown wooden lounge chairs near body of water during daytime",
		caption: "Lakeside Infinity Pool & Sun Deck",
		credit: {
			photographer: "Yuliya Pankevich",
			source: "Unsplash",
			sourceUrl: "https://unsplash.com/@i_story_pictures?utm_source=lakeside_hotel&utm_medium=referral",
			photoPageUrl: "https://unsplash.com/photos/brown-wooden-lounge-chairs-near-body-of-water-during-daytime-oyxsG2Lh_uA"
		}
	},
	{
		id: "gallery-2",
		onlineUrl: "https://images.unsplash.com/photo-1782890790046-2aefb0b503cb?auto=format&fit=crop&w=1200&q=80",
		localPath: "/images/hotel/gallery-2.jpg",
		fallbackPath: FALLBACK_PLACEHOLDER_IMAGE,
		alt: "Modern hotel lobby with lounge seating and reception desk",
		caption: "Grand Reception & Marble Lobby",
		credit: {
			photographer: "Maverick Frame",
			source: "Unsplash",
			sourceUrl: "https://unsplash.com/@maverickframe?utm_source=lakeside_hotel&utm_medium=referral",
			photoPageUrl: "https://unsplash.com/photos/modern-hotel-lobby-with-lounge-seating-and-reception-desk--l1mdvHjaR4"
		}
	},
	{
		id: "gallery-3",
		onlineUrl: "https://images.unsplash.com/photo-1781457588489-a81f132b953c?auto=format&fit=crop&w=1200&q=80",
		localPath: "/images/hotel/gallery-3.jpg",
		fallbackPath: FALLBACK_PLACEHOLDER_IMAGE,
		alt: "Illuminated stone archway with outdoor dining table and chairs",
		caption: "Waterfront Fine Dining Terrace",
		credit: {
			photographer: "Anastase Maragos",
			source: "Unsplash",
			sourceUrl: "https://unsplash.com/@visualsbyroyalz?utm_source=lakeside_hotel&utm_medium=referral",
			photoPageUrl: "https://unsplash.com/photos/illuminated-stone-archway-with-outdoor-dining-table-and-chairs-HUWhOQ9bZTU"
		}
	},
	{
		id: "gallery-4",
		onlineUrl: "https://images.unsplash.com/photo-1761470575018-135c213340eb?auto=format&fit=crop&w=1200&q=80",
		localPath: "/images/hotel/gallery-4.jpg",
		fallbackPath: FALLBACK_PLACEHOLDER_IMAGE,
		alt: "A modern steam room with a candle and ambient lighting",
		caption: "Spa & Wellness Pavilion",
		credit: {
			photographer: "Dominik Neuner",
			source: "Unsplash",
			sourceUrl: "https://unsplash.com/@moalach?utm_source=lakeside_hotel&utm_medium=referral",
			photoPageUrl: "https://unsplash.com/photos/a-modern-steam-room-with-a-candle-and-ambient-lighting-9qYFu1NzpS8"
		}
	},
	{
		id: "gallery-5",
		onlineUrl: "https://images.unsplash.com/photo-1785939949133-77003bdc3bd1?auto=format&fit=crop&w=1200&q=80",
		localPath: "/images/hotel/gallery-5.jpg",
		fallbackPath: FALLBACK_PLACEHOLDER_IMAGE,
		alt: "Golden sunrise over a calm lake with a wooden pier",
		caption: "Private Sunrise Boat Jetty",
		credit: {
			photographer: "Pascal Debrunner",
			source: "Unsplash",
			sourceUrl: "https://unsplash.com/@debrupas?utm_source=lakeside_hotel&utm_medium=referral",
			photoPageUrl: "https://unsplash.com/photos/golden-sunrise-over-a-calm-lake-with-a-wooden-pier-AADNkg0bHgk"
		}
	},
	{
		id: "gallery-6",
		onlineUrl: "https://images.unsplash.com/photo-1758448511255-ac2a24a135d7?auto=format&fit=crop&w=1200&q=80",
		localPath: "/images/hotel/gallery-6.jpg",
		fallbackPath: FALLBACK_PLACEHOLDER_IMAGE,
		alt: "Modern lounge area with contemporary furniture and large windows",
		caption: "Signature Lounge & Espresso Bar",
		credit: {
			photographer: "Aalo Lens",
			source: "Unsplash",
			sourceUrl: "https://unsplash.com/@aalolens?utm_source=lakeside_hotel&utm_medium=referral",
			photoPageUrl: "https://unsplash.com/photos/modern-lounge-area-with-contemporary-furniture-and-large-windows-yGEohCLnrl0"
		}
	},
	{
		id: "gallery-7",
		onlineUrl: "https://images.unsplash.com/photo-1792422885608-221072dedaa5?auto=format&fit=crop&w=1200&q=80",
		localPath: "/images/hotel/gallery-7.jpg",
		fallbackPath: FALLBACK_PLACEHOLDER_IMAGE,
		alt: "A stone patio with a round table under a hanging lantern looking toward a courtyard fountain",
		caption: "Courtyard Gardens & Lantern Walk",
		credit: {
			photographer: "Michael Navarro",
			source: "Unsplash",
			sourceUrl: "https://unsplash.com/@mitchnavar?utm_source=lakeside_hotel&utm_medium=referral",
			photoPageUrl: "https://unsplash.com/photos/stone-patio-with-fountain-and-lantern-zCY9SI_frOg"
		}
	},
	{
		id: "gallery-8",
		onlineUrl: "https://images.unsplash.com/photo-1791275797358-ca636ba27e61?auto=format&fit=crop&w=1200&q=80",
		localPath: "/images/hotel/gallery-8.jpg",
		fallbackPath: FALLBACK_PLACEHOLDER_IMAGE,
		alt: "A hotel exterior with warm yellow lights at night and wooden balconies",
		caption: "Evening Lakeside Facade",
		credit: {
			photographer: "Theo Lonic",
			source: "Unsplash",
			sourceUrl: "https://unsplash.com/@thorai9akira?utm_source=lakeside_hotel&utm_medium=referral",
			photoPageUrl: "https://unsplash.com/photos/hotel-exterior-with-warm-night-lights-LQJFPLtyDLE"
		}
	}
]

/**
 * Per-room 3-photo sets organized into public/images/rooms/{single,double,deluxe,suite,family}/.
 */
export const roomImagesByName = {
	"Classic Lakeside Single": [
		createImageEntry("/images/rooms/single/classic-1.jpg", "Cozy modern bedroom with single bed, window, and blue decor", "https://images.unsplash.com/photo-1781249144056-ec397e444dfa?auto=format&fit=crop&w=1200&q=80", "Irena Oze", "https://unsplash.com/@iistyle?utm_source=lakeside_hotel&utm_medium=referral", "https://unsplash.com/photos/cozy-modern-bedroom-with-single-bed-window-and-blue-decor--bKPWxIX3nI"),
		createImageEntry("/images/rooms/single/classic-2.jpg", "Indoor corner with round table, lamp, cup, and window", "https://images.unsplash.com/photo-1778855400144-2cceefcfa940?auto=format&fit=crop&w=1200&q=80", "N1CE", "https://unsplash.com/@n1ce?utm_source=lakeside_hotel&utm_medium=referral", "https://unsplash.com/photos/indoor-corner-with-round-table-lamp-cup-and-window-2yb36WKoB9U"),
		createImageEntry("/images/rooms/single/classic-3.jpg", "a bathroom with a shower, toilet and sink", "https://images.unsplash.com/photo-1704428381342-ea9df943619e?auto=format&fit=crop&w=1200&q=80", "Suzanne Rushton", "https://unsplash.com/@suzanne_ella?utm_source=lakeside_hotel&utm_medium=referral", "https://unsplash.com/photos/a-bathroom-with-a-shower-toilet-and-sink-a5t48en12Ek")
	],
	"Garden View Solo Studio": [
		createImageEntry("/images/rooms/single/garden-1.jpg", "Minimalist bedroom with a neatly made bed", "https://images.unsplash.com/photo-1774437290582-1e859402001f?auto=format&fit=crop&w=1200&q=80", "Wemel Wood", "https://unsplash.com/@wemelwood?utm_source=lakeside_hotel&utm_medium=referral", "https://unsplash.com/photos/minimalist-bedroom-with-a-neatly-made-bed-uhQHGyLungI"),
		createImageEntry("/images/rooms/single/garden-2.jpg", "brown wooden table near white bed", "https://images.unsplash.com/photo-1601565415267-724db0e9fbdf?auto=format&fit=crop&w=1200&q=80", "reisetopia", "https://unsplash.com/@reisetopia?utm_source=lakeside_hotel&utm_medium=referral", "https://unsplash.com/photos/brown-wooden-table-near-white-bed-KSmhDzx1tvo"),
		createImageEntry("/images/rooms/single/garden-3.jpg", "a bathroom with a walk in shower next to a sink", "https://images.unsplash.com/photo-1643768664582-716ecee8ce06?auto=format&fit=crop&w=1200&q=80", "Benjamin R.", "https://unsplash.com/@dapperprofessional?utm_source=lakeside_hotel&utm_medium=referral", "https://unsplash.com/photos/a-bathroom-with-a-walk-in-shower-next-to-a-sink-NcqKlCLnmFA")
	],
	"Superior Double Retreat": [
		createImageEntry("/images/rooms/double/retreat-1.jpg", "A hotel bedroom with a large bed, patterned wall, and modern pendant lights", "https://images.unsplash.com/photo-1685592437742-3b56edb46b15?auto=format&fit=crop&w=1200&q=80", "Frugal Flyer", "https://unsplash.com/@frugalflyer?utm_source=lakeside_hotel&utm_medium=referral", "https://unsplash.com/photos/hotel-bedroom-with-modern-pendant-lights-NYpT6hsGQoc"),
		createImageEntry("/images/rooms/double/retreat-2.jpg", "A well-lit hotel room with seating and a desk", "https://images.unsplash.com/photo-1776763018821-8feeaeeee0a5?auto=format&fit=crop&w=1200&q=80", "Antonio Araujo", "https://unsplash.com/@antonioaaaraujo?utm_source=lakeside_hotel&utm_medium=referral", "https://unsplash.com/photos/a-well-lit-hotel-room-with-seating-and-a-desk-xQbmc2FnK3Y"),
		createImageEntry("/images/rooms/double/retreat-3.jpg", "A modern bathroom with white tiled walls, a glass shower, and stone flooring", "https://images.unsplash.com/photo-1789121274502-84fe89234993?auto=format&fit=crop&w=1200&q=80", "Hari's Court Hotel", "https://unsplash.com/@hariscourtdelhi?utm_source=lakeside_hotel&utm_medium=referral", "https://unsplash.com/photos/modern-bathroom-with-white-tiled-walls-JU-5rt6aFNI")
	],
	"Waterfront Twin Double": [
		createImageEntry("/images/rooms/double/twin-1.jpg", "Twin beds in a bright room with a sea view", "https://images.unsplash.com/photo-1779870458288-95fd59cd2c5b?auto=format&fit=crop&w=1200&q=80", "Sang Ho", "https://unsplash.com/@hovansang18?utm_source=lakeside_hotel&utm_medium=referral", "https://unsplash.com/photos/twin-beds-in-a-bright-room-with-a-sea-view-uXYHodDhiG4"),
		createImageEntry("/images/rooms/double/twin-2.jpg", "A railing overlooks sparkling water with green leaves above", "https://images.unsplash.com/photo-1779426031374-a017553256ae?auto=format&fit=crop&w=1200&q=80", "Paul Yong", "https://unsplash.com/@paulysj?utm_source=lakeside_hotel&utm_medium=referral", "https://unsplash.com/photos/a-railing-overlooks-sparkling-water-with-green-leaves-above-vxP3LAH46Rs"),
		createImageEntry("/images/rooms/double/twin-3.jpg", "a white toilet sitting next to a walk in shower", "https://images.unsplash.com/photo-1702014860610-06a4c3f83381?auto=format&fit=crop&w=1200&q=80", "Aquilion Property", "https://unsplash.com/@aquilionproperty?utm_source=lakeside_hotel&utm_medium=referral", "https://unsplash.com/photos/a-white-toilet-sitting-next-to-a-walk-in-shower-dZYYr4rO3DI")
	],
	"Emerald Lake Deluxe": [
		createImageEntry("/images/rooms/deluxe/emerald-1.jpg", "A 3D render of a modern hotel bedroom with a green velvet headboard and wooden flooring", "https://images.unsplash.com/photo-1792744837464-49d763abcd17?auto=format&fit=crop&w=1200&q=80", "ajay Thakur", "https://unsplash.com/@ajaytravel9?utm_source=lakeside_hotel&utm_medium=referral", "https://unsplash.com/photos/modern-hotel-bedroom-with-green-headboard-pt3skDb2PLw"),
		createImageEntry("/images/rooms/deluxe/emerald-2.jpg", "A view of Hallstatt lake and mountains from a wooden balcony in Hallstatt, Austria", "https://images.unsplash.com/photo-1794413637153-187d4c708aad?auto=format&fit=crop&w=1200&q=80", "Shoham Avisrur", "https://unsplash.com/@shoham_avisrur?utm_source=lakeside_hotel&utm_medium=referral", "https://unsplash.com/photos/hallstatt-lake-and-mountains-in-austria-PVp106RerLQ"),
		createImageEntry("/images/rooms/deluxe/emerald-3.jpg", "a bathroom with a plant and a bathtub", "https://images.unsplash.com/photo-1717497043540-d45bf85e5d38?auto=format&fit=crop&w=1200&q=80", "Vije Vijendranath", "https://unsplash.com/@vijev?utm_source=lakeside_hotel&utm_medium=referral", "https://unsplash.com/photos/a-bathroom-with-a-plant-and-a-bathtub-w8FEsHwwL10")
	],
	"Heritage Terrace Deluxe": [
		createImageEntry("/images/rooms/deluxe/heritage-1.jpg", "A wood-paneled hotel room with a bed, lamps, and a framed portrait in Stockholm", "https://images.unsplash.com/photo-1590381105924-c72589b9ef3f?auto=format&fit=crop&w=1200&q=80", "Rod Long", "https://unsplash.com/@rodlong?utm_source=lakeside_hotel&utm_medium=referral", "https://unsplash.com/photos/hotel-room-with-wood-paneling-in-stockholm-2P_ifaetDm0"),
		createImageEntry("/images/rooms/deluxe/heritage-2.jpg", "A wooden balcony overlooking a calm lake with autumn mountains in Hallstatt, Austria", "https://images.unsplash.com/photo-1794413636119-5efdd3563ce7?auto=format&fit=crop&w=1200&q=80", "Shoham Avisrur", "https://unsplash.com/@shoham_avisrur?utm_source=lakeside_hotel&utm_medium=referral", "https://unsplash.com/photos/wooden-balcony-overlooking-hallstatt-lake-eNLuPR220wo"),
		createImageEntry("/images/rooms/deluxe/heritage-3.jpg", "a bathroom with a tub and stool", "https://images.unsplash.com/photo-1651065207820-0ffcdf46c6c6?auto=format&fit=crop&w=1200&q=80", "Flavio Anibal", "https://unsplash.com/@flavioanibal1?utm_source=lakeside_hotel&utm_medium=referral", "https://unsplash.com/photos/a-bathroom-with-a-tub-and-stool-eXy5-E9Y5uE")
	],
	"Deluxe Suite": [
		createImageEntry("/images/rooms/deluxe/suite-1.jpg", "A modern bedroom with a blue upholstered headboard and dark wooden blinds", "https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1200&q=80", "mark champs", "https://unsplash.com/@markchamps21?utm_source=lakeside_hotel&utm_medium=referral", "https://unsplash.com/photos/modern-bedroom-with-blue-headboard-Id2IIl1jOB0"),
		createImageEntry("/images/rooms/deluxe/suite-2.jpg", "A brown sofa and two wooden chairs in a hotel room interior", "https://images.unsplash.com/photo-1790774885029-1420bdab9156?auto=format&fit=crop&w=1200&q=80", "Rakib Khan", "https://unsplash.com/@rakibkhulna?utm_source=lakeside_hotel&utm_medium=referral", "https://unsplash.com/photos/hotel-room-with-sofa-and-chairs-aFtZj8nDPho"),
		createImageEntry("/images/rooms/deluxe/suite-3.jpg", "white ceramic bathtub with stainless steel faucet", "https://images.unsplash.com/photo-1611066415506-54b1bf5da1f7?auto=format&fit=crop&w=1200&q=80", "immo RENOVATION", "https://unsplash.com/@immorenovation?utm_source=lakeside_hotel&utm_medium=referral", "https://unsplash.com/photos/white-ceramic-bathtub-with-stainless-steel-faucet-G459ni0RpiM")
	],
	"Lakeview Deluxe Suite": [
		createImageEntry("/images/rooms/deluxe/lakeview-1.jpg", "Spacious hotel room with a large bed and scenic view", "https://images.unsplash.com/photo-1776500587875-8a0653e9c10e?auto=format&fit=crop&w=1200&q=80", "Tran Vinh", "https://unsplash.com/@vinhtran21?utm_source=lakeside_hotel&utm_medium=referral", "https://unsplash.com/photos/spacious-hotel-room-with-a-large-bed-and-scenic-view-yTOvgPo6470"),
		createImageEntry("/images/rooms/deluxe/lakeview-2.jpg", "a living area with a couch, chair, table, and windows", "https://images.unsplash.com/photo-1646974400439-321c4a9240b9?auto=format&fit=crop&w=1200&q=80", "Masato Tsuchiya", "https://unsplash.com/@masatogoodbye?utm_source=lakeside_hotel&utm_medium=referral", "https://unsplash.com/photos/a-living-area-with-a-couch-chair-table-and-windows-Gi5uI8uZJjg"),
		createImageEntry("/images/rooms/deluxe/lakeview-3.jpg", "A bathtub in a bathroom with a wooden stand", "https://images.unsplash.com/photo-1733253956603-a417ec11cc77?auto=format&fit=crop&w=1200&q=80", "Frugal Flyer", "https://unsplash.com/@frugalflyer?utm_source=lakeside_hotel&utm_medium=referral", "https://unsplash.com/photos/a-bathtub-in-a-bathroom-with-a-wooden-stand-iXtriAA5HWk")
	],
	"Royal Panoramic Suite": [
		createImageEntry("/images/rooms/suite/royal-1.jpg", "A bedroom with a white bed and a wooden headboard", "https://images.unsplash.com/photo-1731336478850-6bce7235e320?auto=format&fit=crop&w=1200&q=80", "Antonio Araujo", "https://unsplash.com/@antonioaaaraujo?utm_source=lakeside_hotel&utm_medium=referral", "https://unsplash.com/photos/a-bedroom-with-a-white-bed-and-a-wooden-headboard-WWYF8Lts8Ho"),
		createImageEntry("/images/rooms/suite/royal-2.jpg", "A beige sofa, two wooden chairs, and a glass coffee table in a living room", "https://images.unsplash.com/photo-1790774873665-5ae9ce1b40e9?auto=format&fit=crop&w=1200&q=80", "Rakib Khan", "https://unsplash.com/@rakibkhulna?utm_source=lakeside_hotel&utm_medium=referral", "https://unsplash.com/photos/living-room-with-sofa-and-chairs-1g6lSLeowbQ"),
		createImageEntry("/images/rooms/suite/royal-3.jpg", "Luxury hotel room with city view and bathtub", "https://images.unsplash.com/photo-1777180249046-abf7d640e0d9?auto=format&fit=crop&w=1200&q=80", "Dynamic Hong Kong", "https://unsplash.com/@dynamic_hk?utm_source=lakeside_hotel&utm_medium=referral", "https://unsplash.com/photos/luxury-hotel-room-with-city-view-and-bathtub-Yo-OcToq2XE")
	],
	"Grand Family Villa Suite": [
		createImageEntry("/images/rooms/family/villa-1.jpg", "A luxurious hotel room with two beds", "https://images.unsplash.com/photo-1741506131058-533fcf894483?auto=format&fit=crop&w=1200&q=80", "Alex Muzenhardt", "https://unsplash.com/@amuzenhardt?utm_source=lakeside_hotel&utm_medium=referral", "https://unsplash.com/photos/a-luxurious-hotel-room-with-two-beds-4MQ0T4zBIys"),
		createImageEntry("/images/rooms/family/villa-2.jpg", "gray sectional couch beside brown wooden coffee table", "https://images.unsplash.com/photo-1631049421788-6ce0054149f0?auto=format&fit=crop&w=1200&q=80", "Point3D Commercial Imaging Ltd.", "https://unsplash.com/@3dottawa?utm_source=lakeside_hotel&utm_medium=referral", "https://unsplash.com/photos/gray-sectional-couch-beside-brown-wooden-coffee-table-2tV56K4c8ME"),
		createImageEntry("/images/rooms/family/villa-3.jpg", "A bathroom with a tub and a green wall", "https://images.unsplash.com/photo-1729638652129-ae17010946b6?auto=format&fit=crop&w=1200&q=80", "Dzordzoe Noamesi", "https://unsplash.com/@dzn__?utm_source=lakeside_hotel&utm_medium=referral", "https://unsplash.com/photos/a-bathroom-with-a-tub-and-a-green-wall-N9P3lkJvTIg")
	]
}

export const roomImagesByType = {
	Single: roomImagesByName["Classic Lakeside Single"],
	Double: roomImagesByName["Superior Double Retreat"],
	Deluxe: roomImagesByName["Emerald Lake Deluxe"],
	"Deluxe Suite": roomImagesByName["Deluxe Suite"],
	Suite: roomImagesByName["Royal Panoramic Suite"],
	Family: roomImagesByName["Grand Family Villa Suite"]
}

export const ROOM_CATALOG_DATA = [
	{
		id: 1,
		roomType: "Single",
		title: "Classic Lakeside Single",
		roomPrice: 2800,
		maxGuests: 1,
		description:
			"An intimate, sun-lit sanctuary tailored for solo travelers, featuring custom teakwood furnishings, plush linen bedding, and peaceful courtyard views.",
		amenities: ["High-Speed Wi-Fi", "Breakfast Included", "Smart TV", "Work Desk", "Rain Shower"],
		images: roomImagesByName["Classic Lakeside Single"]
	},
	{
		id: 2,
		roomType: "Single",
		title: "Garden View Solo Studio",
		roomPrice: 3200,
		maxGuests: 1,
		description:
			"Minimalist studio overlooking our manicured botanical gardens, complete with artisan pour-over coffee bar, blackout drapery, and a calm writing corner.",
		amenities: ["High-Speed Wi-Fi", "Garden View", "Breakfast Included", "Coffee Maker", "AC"],
		images: roomImagesByName["Garden View Solo Studio"]
	},
	{
		id: 3,
		roomType: "Double",
		title: "Superior Double Retreat",
		roomPrice: 4200,
		maxGuests: 2,
		description:
			"Warm contemporary luxury for couples or colleagues, offering a king-size orthopedic mattress, marble vanity bathroom, and curated mini bar.",
		amenities: ["High-Speed Wi-Fi", "King Bed", "Breakfast Included", "Mini Bar", "24/7 Room Service"],
		images: roomImagesByName["Superior Double Retreat"]
	},
	{
		id: 4,
		roomType: "Double",
		title: "Waterfront Twin Double",
		roomPrice: 4600,
		maxGuests: 2,
		description:
			"Airy waterfront accommodation with twin plush beds, floor-to-ceiling sheer curtains, and a private Juliet balcony catching the morning lake breeze.",
		amenities: ["Lake View", "High-Speed Wi-Fi", "Balcony", "Breakfast Included", "Laundry Service"],
		images: roomImagesByName["Waterfront Twin Double"]
	},
	{
		id: 5,
		roomType: "Deluxe",
		title: "Emerald Lake Deluxe",
		roomPrice: 6200,
		maxGuests: 3,
		description:
			"Spacious corner deluxe room framed by emerald water panoramas, complete with a velvet lounge sofa, soaking tub, and evening turndown service.",
		amenities: ["Panoramic Lake View", "Soaking Tub", "High-Speed Wi-Fi", "Breakfast Included", "Pool Access", "Smart TV"],
		images: roomImagesByName["Emerald Lake Deluxe"]
	},
	{
		id: 6,
		roomType: "Deluxe",
		title: "Heritage Terrace Deluxe",
		roomPrice: 6800,
		maxGuests: 3,
		description:
			"Handcrafted brass accents meet modern serenity on a private sunset terrace overlooking the water, ideal for unhurried weekend escapes.",
		amenities: ["Private Terrace", "Lake View", "High-Speed Wi-Fi", "Breakfast Included", "Spa Discount", "Mini Bar"],
		images: roomImagesByName["Heritage Terrace Deluxe"]
	},
	{
		id: 7,
		roomType: "Suite",
		title: "Royal Panoramic Suite",
		roomPrice: 10500,
		maxGuests: 4,
		description:
			"Our flagship waterfront suite featuring a separate living parlor, private dining alcove, freestanding stone bathtub, and complimentary airport chauffeur.",
		amenities: ["Separate Living Room", "Panoramic Lake View", "Airport Chauffeur", "Breakfast & High Tea", "Spa Bathtub", "Butler Service"],
		images: roomImagesByName["Royal Panoramic Suite"]
	},
	{
		id: 8,
		roomType: "Family",
		title: "Grand Family Villa Suite",
		roomPrice: 12500,
		maxGuests: 6,
		description:
			"Designed for memorable family gatherings with interconnecting sleeping quarters, spacious lounge, lakeside veranda, and kid-friendly dining perks.",
		amenities: ["Interconnecting Suite", "Private Veranda", "Breakfast Included", "Parking Space", "High-Speed Wi-Fi", "Board Games & Smart TV"],
		images: roomImagesByName["Grand Family Villa Suite"]
	}
]

const inrFormatter = new Intl.NumberFormat("en-IN", {
	style: "currency",
	currency: "INR",
	maximumFractionDigits: 0
})

export function formatINR(amount) {
	const numeric = Number(amount)
	if (Number.isNaN(numeric)) return "₹0"
	return inrFormatter.format(numeric)
}

/**
 * Estimates Indian hotel GST using slab rates:
 * - 5% for nightly room tariff up to Rs 7,500
 * - 18% above Rs 7,500 per night
 * Always verify current tariff slabs on the official GST portal (cbic-gst.gov.in).
 */
export function calculateGstEstimate(nightlyRate, nights = 1) {
	const rate = Number(nightlyRate) || 0
	const stayNights = Math.max(Number(nights) || 0, 0)
	const subtotal = rate * stayNights
	const gstRate = rate > 7500 ? 0.18 : 0.05
	const gstAmount = Math.round(subtotal * gstRate)
	return {
		subtotal,
		gstRatePercent: Math.round(gstRate * 100),
		gstAmount,
		total: subtotal + gstAmount
	}
}

export function findRoomCatalogEntry(room) {
	if (!room) return null
	const titleLower = (room.title || room.name || "").trim().toLowerCase()
	if (titleLower) {
		const byTitle = ROOM_CATALOG_DATA.find((entry) => entry.title.toLowerCase() === titleLower)
		if (byTitle) return byTitle
	}
	return null
}

function findImagesByName(room) {
	const nameCandidates = [room?.title, room?.name]
		.map((val) => (val || "").trim().toLowerCase())
		.filter(Boolean)

	for (const candidate of nameCandidates) {
		const matchedKey = Object.keys(roomImagesByName).find(
			(key) => key.toLowerCase() === candidate
		)
		if (matchedKey) {
			return roomImagesByName[matchedKey]
		}
	}
	return null
}

function findImagesByType(room) {
	const rawType = (room?.roomType || "").trim().toLowerCase()
	if (!rawType) return null

	const exactKey = Object.keys(roomImagesByType).find((key) => key.toLowerCase() === rawType)
	if (exactKey) {
		return roomImagesByType[exactKey]
	}
	if (rawType.includes("family")) return roomImagesByType.Family
	if (rawType.includes("deluxe") && rawType.includes("suite")) return roomImagesByType["Deluxe Suite"]
	if (rawType.includes("suite")) return roomImagesByType.Suite
	if (rawType.includes("deluxe")) return roomImagesByType.Deluxe
	if (rawType.includes("double") || rawType.includes("twin")) return roomImagesByType.Double
	if (rawType.includes("single") || rawType.includes("solo")) return roomImagesByType.Single
	return null
}

function isUsableBackendUrl(url) {
	if (!url || typeof url !== "string") return false
	const trimmed = url.trim()
	if (!trimmed) return false
	if (trimmed.includes("example.com")) return false
	if (/^\/images\/rooms\/room-\d+\//i.test(trimmed)) return false
	return true
}

/**
 * Resolves a 3-photo gallery for any room:
 * 1) Match by room name (`roomImagesByName`)
 * 2) Match by room type (`roomImagesByType`)
 * 3) Overlay usable backend-stored image URLs (`photoUrls` / `photoUrl`) when present
 * 4) Fall back to `FALLBACK_PLACEHOLDER_IMAGE` only as the final onError fallback
 */
export function getRoomImages(room) {
	const mappedSet = findImagesByName(room) || findImagesByType(room) || []

	const backendUrls = []
	if (Array.isArray(room?.photoUrls)) {
		room.photoUrls.forEach((url) => {
			if (isUsableBackendUrl(url) && !backendUrls.includes(url.trim())) {
				backendUrls.push(url.trim())
			}
		})
	}
	const singleBackendUrl = room?.photoUrl || room?.photo
	if (isUsableBackendUrl(singleBackendUrl)) {
		const trimmed = singleBackendUrl.trim()
		if (!backendUrls.includes(trimmed)) {
			backendUrls.unshift(trimmed)
		}
	}

	const count = Math.max(mappedSet.length, backendUrls.length, 1)
	const gallery = []
	for (let i = 0; i < count; i++) {
		const mappedImg = mappedSet[i] || mappedSet[0]
		const backendUrl = backendUrls[i] || ""
		const isBackendRemote =
			backendUrl.startsWith("http://") ||
			backendUrl.startsWith("https://") ||
			backendUrl.startsWith("data:")

		const onlineUrl = mappedImg?.onlineUrl || (isBackendRemote ? backendUrl : "")
		const localPath =
			mappedImg?.localPath || (!isBackendRemote && backendUrl ? backendUrl : FALLBACK_PLACEHOLDER_IMAGE)

		gallery.push({
			onlineUrl,
			localPath,
			fallbackPath: FALLBACK_PLACEHOLDER_IMAGE,
			alt: mappedImg?.alt || `${room?.title || room?.roomType || "LakeSide Room"} photo ${i + 1}`,
			credit: mappedImg?.credit || null
		})
	}

	return gallery
}

export function getRoomMedia(room) {
	const gallery = getRoomImages(room)
	return {
		primary: gallery[0],
		gallery,
		catalogEntry: findRoomCatalogEntry(room)
	}
}
