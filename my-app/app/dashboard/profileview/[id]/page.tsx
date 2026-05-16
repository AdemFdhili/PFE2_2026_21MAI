"use client"

import { useParams, useRouter } from "next/navigation"
import { useQuery } from "@tanstack/react-query"
import { Avatar, Button, Tag, Typography, Spin, Modal } from "antd"
import { ArrowLeftOutlined, PlusOutlined } from "@ant-design/icons"
import { useState } from "react"
import Image from "next/image"
import { getApplicationById } from "@/app/api/applications"
import { STATUS_CONFIG } from "@/lib/M_data"
import DocCard from "@/app/component/cards/doccard"
import { Project } from "@/lib/types"
import linkArrow from "@/app/assets/linkArrow.jpg"
import fileIcon from "@/app/assets/_File upload icon.jpg"
import ProjectModal from "@/app/component/modal/Projectmodal"
import { decodeHtml } from "@/app/component/decodehtml"

const { Title, Text } = Typography

const CandidateProfilePage = () => {
  const router = useRouter()
  const params = useParams()
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [bioExpanded, setBioExpanded] = useState(false)



  const { data: application, isLoading } = useQuery({
    queryKey: ["application", params.id],
    queryFn: () => getApplicationById(params.id as string),
    enabled: !!params.id,
  })



  const cleanBio = decodeHtml(application?.bio ?? "<p>No bio provided.</p>");
  const projects = application?.projects as unknown as Project[]

  return (
    <div className="flex flex-col items-start gap-8 px-6 py-6 pb-12 bg-[#FCFCFD] min-h-screen">

      <Button
        icon={<ArrowLeftOutlined />}
        onClick={() => router.back()}
        className="text-sm font-medium text-gray-700 border-gray-200 rounded-lg"
      >
        Go Back
      </Button>

      <Spin spinning={isLoading} size="large" className="w-full">


        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-4">
            <Avatar
              size={64}
              src={application?.avatar_url} >
            </Avatar>
            <div>
              <Title level={3} className="!mb-0 !text-gray-900">
                {`${application?.first_name} ${application?.last_name}`}
              </Title>
              <Text className="text-sm text-gray-400">{application?.candidate_email}</Text>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Tag
              color={STATUS_CONFIG[application?.status ?? "pending"]?.color ?? "default"}
              className="text-sm font-medium rounded-full px-3 py-0.5 border-0 m-0"
            >
              {STATUS_CONFIG[application?.status ?? "pending"]?.label ?? application?.status}
            </Tag>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              href={application?.portfolio ?? "#"}
              target="_blank"
              className="w-32 rounded-lg bg-purple-600 border-purple-600 text-sm font-semibold hover:!bg-purple-700"
            >
              View Portfolio
            </Button>
          </div>
        </div>


        <div className="w-full flex flex-col gap-5 mt-8">
          <div>
            <Title level={4} className="!font-sans !text-lg !font-medium !leading-7 !tracking-normal !text-[#101828]">
              Experience
            </Title>
            <Text className="!font-sans !text-sm !font-normal !leading-5 !tracking-normal !text-[#667085]">
              {application?.summary}
            </Text>
          </div>
          <hr className="border-t border-gray-100" />

          <div className="grid grid-cols-2 gap-12" style={{ gridTemplateColumns: "1fr 1fr" }}>

              <div className="flex flex-col gap-5 min-w-0 min-h-52">
                  <Title className="!font-sans !text-lg !font-medium !leading-7 !tracking-normal !text-[#101828] !-mb-2">
                    About me
                  </Title>                
                    <div
                      className={`!text-sm !text-gray-500 !leading-relaxed !overflow-hidden !transition-all !duration-300 !break-words !whitespace-normal
                        [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mt-1 [&_ul]:space-y-1
                        [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mt-1 [&_ol]:space-y-1
                        [&_li]:leading-relaxed [&_p]:mb-2 [&_p:last-child]:mb-0
                        [&_strong]:font-semibold [&_strong]:text-gray-800
                        [&_a]:text-[#7552cc] [&_a]:underline
                        ${bioExpanded ? "" : "line-clamp-3"}
                      `}
                      dangerouslySetInnerHTML={{ __html: cleanBio }}
                    />
                <Button
                  type="link"
                  className="!-ml-4 h-auto w-fit text-sm font-semibold !text-[#7552cc] !no-underline"
                  onClick={() => setBioExpanded((prev) => !prev)}
                >
                  {bioExpanded ? "Show less" : "Read more"}
                </Button>
              </div>


            <div className="grid grid-cols-2 gap-5">
              <div className="flex flex-col gap-1">
                <Text className="!font-inter !font-medium !text-[14px] !leading-[20px] !tracking-normal !text-gray-500">Location</Text>
                <span className="!font-inter !font-medium !text-[16px] !leading-[24px] !tracking-normal !text-gray-700">
                {application?.country ?? "—"}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <Text className="!font-inter !font-medium !text-[14px] !leading-[20px] !tracking-normal !text-gray-500">Website</Text>
                <a
                  href={application?.website ?? "#"}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex !font-inter !font-medium gap-1 !text-[#7f56d9]"
                >
                  {application?.website?.replace(/^https?:\/\//, "") ?? "—"}
                  <Image src={linkArrow} alt="" width={9} height={9} style={{ objectFit: "contain" }} />
                </a>
              </div>
              <div className="flex flex-col gap-1">
                <Text className="!font-inter !font-medium !text-[14px] !leading-[20px] !tracking-normal !text-gray-500">Portfolio</Text>
                <a
                  href={application?.portfolio ?? "#"}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex !font-inter !font-medium gap-1 !text-[#7f56d9]"
                >
                  {application?.portfolio?.replace(/^https?:\/\//, "") ?? ""}
                  <Image src={linkArrow} alt="" width={9} height={9} style={{ objectFit: "contain" }} />
                </a>
              </div>
              <div className="flex flex-col gap-1">
                <Text className="!font-inter !font-medium !text-[14px] !leading-[20px] !tracking-normal !text-gray-500">Email</Text>
                <a
                  href={`mailto:${application?.candidate_email ?? ""}`}
                  className="inline-flex !font-inter !font-medium gap-1 !text-[#7f56d9]"
                >
                  {application?.candidate_email ?? ""}
                  <Image src={linkArrow} alt="" width={9} height={9} style={{ objectFit: "contain" }} />
                </a>
              </div>
            </div>
          </div>

          <hr className="border-t border-gray-100" />

          <div className="grid grid-cols-2 gap-6">
            <div>
                  <Title className="!font-sans !text-lg !font-medium !leading-7 !tracking-normal !text-[#101828] mb-1">
                    Motivational letter
                  </Title>   
                <DocCard
                  name={application?.motivational_letter_name ?? "Motivational letter.pdf"}
                  url={application?.motivational_letter_url ?? ""}
                  icon={<Image src={fileIcon} alt="file" width={40} height={40} style={{ objectFit: "contain" }} />}
                />
            </div>
            <div>
                  <Title className="!font-sans !text-lg !font-medium !leading-7 !tracking-normal !text-[#101828] mb-1">
                    Resume
                  </Title>               
               <DocCard
                name={application?.resume_name ?? "Resume.pdf"}
                url={application?.resume_url ?? ""}
                icon={<Image src={fileIcon} alt="file" width={40} height={40} style={{ objectFit: "contain" }} />}
              />
            </div>
          </div>

          <hr className="border-t border-gray-100" />

          <div className="grid grid-cols-3 gap-4">
            {projects?.map((p, i) => (
              <div
                key={i}
                className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-100"
              >
                <div className="p-5 flex flex-col gap-1 !h-40 ">
                  <Title className="!font-inter !font-medium !text-base !leading-6 !tracking-normal !text-gray-700 !h-10">{p.name}</Title>
                  <Text className="!font-inter !font-normal !text-sm !leading-5 !tracking-normal !text-gray-500">{p.from} — {p.to}</Text>
                </div>
                <div className="border-t border-gray-100 px-5 py-3 flex justify-end">
                  <Button
                    type="link"
                    className="!p-0 !h-auto !text-sm !font-medium !text-purple-700 !no-underline"
                    onClick={() => setSelectedProject(p)}
                  >
                    View details
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </Spin>

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  )
}

export default CandidateProfilePage