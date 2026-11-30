import CategoryProducts from "@/components/CategoryProducts";
import Container from "@/components/Container";
import { Title } from "@/components/ui/text";
import { getCategories, getStorefrontRevision } from "@/sanity/queries";
import React from "react"

const Categorypage = async({params}:{params:Promise< { slug: string}>; }) => {
  const [categories, storefrontRevision] = await Promise.all([
    getCategories(),
    getStorefrontRevision(),
  ]);
  const {slug} = await params;
  return (
    <div className="py-10">
      <Container>
        <Title>Shop{" "}
          <span className="font-bold text-red-600 capitalize tracking-wide">{slug && slug}</span>
        </Title>
        <CategoryProducts key={storefrontRevision} categories={categories} slug={slug}/>
      </Container>
    </div>
  )
}

export default Categorypage;