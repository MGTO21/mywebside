'use client'

import { ProjectImage } from '@/types'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Pagination, Navigation } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/pagination'
import 'swiper/css/navigation'

interface ProjectImageGalleryProps {
  images: ProjectImage[]
  projectTitle: string
}

export function ProjectImageGallery({ images, projectTitle }: ProjectImageGalleryProps) {
  if (!images || images.length === 0) {
    return null
  }

  return (
    <div className="mb-12 rounded-3xl overflow-hidden border border-slate-800">
      <Swiper
        modules={[Pagination, Navigation]}
        pagination={{ clickable: true }}
        navigation={true}
        className="w-full h-[500px] md:h-[600px]"
      >
        {images.map((image) => (
          <SwiperSlide key={image.id} className="relative w-full h-full">
            <img
              src={image.url}
              alt={image.caption || projectTitle}
              className="w-full h-full object-contain bg-slate-900"
              loading="lazy"
              decoding="async"
              fetchPriority="low"
            />
            {image.caption && (
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6">
                <p className="text-white text-sm">{image.caption}</p>
              </div>
            )}
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  )
}

