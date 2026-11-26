terraform {
  required_providers {
    libvirt = {
      source  = "dmacvicar/libvirt"
      version = "0.7.6"
    }
  }
}

provider "libvirt" {
  uri = "qemu:///system"
}

variable "ssh_pub_key" {
  default = "~/.ssh/id_rsa.pub"
}

resource "libvirt_volume" "ubuntu_base" {
  name   = "ubuntu-jammy-base.qcow2"
  pool   = "default"
  source = "https://cloud-images.ubuntu.com/jammy/current/jammy-server-cloudimg-amd64.img"
  format = "qcow2"
}

resource "libvirt_volume" "disk_vm1" {
  name           = "vm1.qcow2"
  pool           = "default"
  base_volume_id = libvirt_volume.ubuntu_base.id
  size           = 10737418240
}

resource "libvirt_volume" "disk_vm2" {
  name           = "vm2.qcow2"
  pool           = "default"
  base_volume_id = libvirt_volume.ubuntu_base.id
  size           = 10737418240
}

resource "libvirt_cloudinit_disk" "init" {
  name = "cloudinit.iso"
  pool = "default"
  user_data = templatefile("${path.module}/cloud_init.yaml", {
    ssh_key = file(pathexpand(var.ssh_pub_key))
  })
}

resource "libvirt_domain" "vm1" {
  name      = "vm1-app-web"
  memory    = 1024
  vcpu      = 1
  cloudinit = libvirt_cloudinit_disk.init.id

  network_interface {
    network_name   = "default"
    wait_for_lease = true
  }
  disk {
    volume_id = libvirt_volume.disk_vm1.id
  }
  console {
    type        = "pty"
    target_type = "serial"
    target_port = "0"
  }
}

resource "libvirt_domain" "vm2" {
  name      = "vm2-api-banco"
  memory    = 2048
  vcpu      = 2
  cloudinit = libvirt_cloudinit_disk.init.id

  network_interface {
    network_name   = "default"
    wait_for_lease = true
  }
  disk {
    volume_id = libvirt_volume.disk_vm2.id
  }
  console {
    type        = "pty"
    target_type = "serial"
    target_port = "0"
  }
}

output "vm1_ip" {
  value = libvirt_domain.vm1.network_interface[0].addresses[0]
}

output "vm2_ip" {
  value = libvirt_domain.vm2.network_interface[0].addresses[0]
}