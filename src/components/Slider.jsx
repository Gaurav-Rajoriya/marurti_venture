import { Children } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination, Keyboard, A11y } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
export default function Slider({ children }) {
  return (
    <Swiper modules={[Pagination, Keyboard, A11y]} keyboard pagination={{ clickable: true }} watchOverflow spaceBetween={24} className="w-full !pb-10 lg:!pb-0"
      breakpoints={{ 0: { slidesPerView: 1.15 }, 640: { slidesPerView: 2 }, 1024: { slidesPerView: 4 } }}>
      {Children.map(children, child => <SwiperSlide className="!h-auto">{child}</SwiperSlide>)}
    </Swiper>
  );
}
