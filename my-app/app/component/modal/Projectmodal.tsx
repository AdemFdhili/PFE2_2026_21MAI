"use client"

import { Modal, Button, Typography } from "antd"
import Image from "next/image"
import { Project } from "@/lib/types"
import linkArrow from "@/app/assets/linkArrow.jpg"

const { Title, Text } = Typography

interface ProjectModalProps {
  project: Project | null
  onClose: () => void
}

const ProjectModal = ({ project, onClose }: ProjectModalProps) => {
  return (
    <Modal
      open={!!project}
      onCancel={onClose}
      footer={null}
      width={560}
      centered
      className="project-modal"
    >
      {project && (
        <div className="flex flex-col gap-4 pt-1">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-purple-100 border-4 border-purple-50 flex items-center justify-center flex-shrink-0">
              <span className="text-purple-600 text-lg font-medium">
                {project.name.charAt(0)}
              </span>
            </div>
            <div>
              <Title level={5} className="!mb-0 !text-gray-900">{project.name}</Title>
              <Text className="text-sm text-gray-500">{project.from} — {project.to}</Text>
            </div>
          </div>
          <hr className="border-t border-gray-100" />
          <p className="text-sm text-gray-500 leading-relaxed m-0">{project.description}</p>
          <div className="flex justify-end gap-3 pt-2">
            <Button onClick={onClose} className="rounded-lg border-gray-200">
              Close
            </Button>
            <Button
              type="primary"
              href={project.url}
              target="_blank"
              className="rounded-lg bg-purple-600 border-purple-600 hover:!bg-purple-700 flex items-center gap-1"
            >
              Visit project
            </Button>
          </div>
        </div>
      )}
    </Modal>
  )
}

export default ProjectModal