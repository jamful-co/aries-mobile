//
//  WeatherModule.swift
//  AriesMobile
//
//  Created by Daniel Jung on 2023/07/20.
//

import Foundation
import WeatherKit

@objc(WeatherModule)
class WeatherModule: RCTEventEmitter {
  @objc override static func requiresMainQueueSetup() -> Bool {
    return true
  }

  @objc override func supportedEvents() -> [String]! {
    return []
  }
  
  // MARK: - Exported methods to JavaScript
  
  @objc
  public func getCurrentWeather(_ coordinate: NSDictionary, resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
    if #available(iOS 16.0, *) {
      guard let latitude = try? Helper.doubleValueFromOptions(coordinate, key: "latitude"),
            let longitude = try? Helper.doubleValueFromOptions(coordinate, key: "longitude") else {
        reject("ERROR", "Coornidate info is not valid", nil)
        return
      }

      let coordinate = CLLocation(latitude: CLLocationDegrees(latitude), longitude: CLLocationDegrees(longitude))

      Task {
        guard let weather = await getWeather(coordinate: coordinate) else {
          reject("ERROR", "Cannot retrieve weather information", nil)
          return
        }
        
        resolve([
          "temperature": weather.currentWeather.temperature.value,
          "humidity": weather.currentWeather.humidity
        ] as [String : Any])
      }
    } else {
      reject("Error", "This feature is only available since iOS 16.", nil)
    }
  }

  // MARK: - Internal methods

  @available(iOS 16.0, *)
  public func getWeather(coordinate: CLLocation) async -> Weather? {
    guard let weather = try? await WeatherService().weather(for: coordinate) else {
      return nil
    }

    return weather
  }
}
