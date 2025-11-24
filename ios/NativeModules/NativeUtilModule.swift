//
//  NativeUtilModule.swift
//  AriesMobile
//
//  Created by Daniel Jung on 1/25/24.
//

import Foundation

@objc(NativeUtilModule)
class NativeUtilModule: RCTEventEmitter {
  @objc override static func requiresMainQueueSetup() -> Bool {
    return true
  }
  
  @objc override func supportedEvents() -> [String]! {
    return []
  }
  
  // MARK: - Exported Methods
}
