import MockDevice from './mock-device.js'
import Lamp from './lamp.js'
import Curtain from './curtain.js'
import Camera from './camera.js'
import AirConditioner from './air-conditioner.js'

export { MockDevice, Lamp, Curtain, Camera, AirConditioner }

export default function setupMockDevice() {
  return new Promise((resolve) => {
    const deviceList = [
      new Lamp('00000000000000000000000000000001'),
      new Curtain('00000000000000000000000000000002'),
      new Camera('00000000000000000000000000000003'),
      new AirConditioner('00000000000000000000000000000004'),
    ]

    for (const device of deviceList) {
      device.model.name += '（3s）'
      device.connect()

      setInterval(() => {
        device.next()
      }, 3 * 1000)
    }

    for (let i = 0; i < 100; i++) {
      const deviceId = (i + 100).toString().padStart(32, '0')
      const deviceType = i % 4
      let device

      switch (deviceType) {
        case 0:
          device = new Lamp(deviceId)
          break
        case 1:
          device = new Curtain(deviceId)
          break
        case 2:
          device = new Camera(deviceId)
          break
        case 3:
          device = new AirConditioner(deviceId)
          break
      }

      device.model.name += '（30s）'
      device.connect()

      setInterval(() => {
        device.next()
      }, 30 * 1000)

      deviceList.push(device)
    }

    console.log('mock device loaded', deviceList.length)

    resolve()
  })
}
