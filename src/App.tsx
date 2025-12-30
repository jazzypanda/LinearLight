import React from 'react';
import styled from 'styled-components';
import { Controls } from './components/Panels/Controls';
import { View3D } from './components/Panels/View3D';
import { View2D } from './components/Panels/View2D';

const AppContainer = styled.div`
  display: grid;
  grid-template-columns: 320px 1fr;
  grid-template-rows: 1fr 1fr;
  height: 100vh;
  width: 100vw;
`;

const Sidebar = styled.div`
  grid-row: 1 / -1;
  grid-column: 1;
  z-index: 10;
  box-shadow: 2px 0 5px rgba(0,0,0,0.1);
`;

const TopPanel = styled.div`
  grid-column: 2;
  grid-row: 1;
  border-bottom: 1px solid #333;
`;

const BottomPanel = styled.div`
  grid-column: 2;
  grid-row: 2;
`;

const App: React.FC = () => {
  return (
    <AppContainer>
      <Sidebar>
        <Controls />
      </Sidebar>
      <TopPanel>
        <View3D />
      </TopPanel>
      <BottomPanel>
        <View2D />
      </BottomPanel>
    </AppContainer>
  );
};

export default App;